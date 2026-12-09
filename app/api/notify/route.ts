import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const ALLOWED_TYPES = new Set([
    'investor_lead',
    'resale_inquiry',
    'franchisor_application',
    'brand_payment_onboarding',
] as const);

type NotifyType =
    | 'investor_lead'
    | 'resale_inquiry'
    | 'franchisor_application'
    | 'brand_payment_onboarding';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// In-memory sliding-window fallback rate limiter (8 requests / 10 minutes)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_WINDOW_SEC = 600;
const RATE_LIMIT_MAX_REQUESTS = 8;
const MAX_TRACKED_KEYS = 5000;
const DEDUPE_WINDOW_MS = 5 * 60 * 1000;
const DB_DEDUPE_LOOKBACK_MS = 15 * 60 * 1000;

const ipRequestsMap = new Map<string, number[]>();
const recentSubmissionsMap = new Map<string, number>();

function isMemoryRateLimited(ip: string, now: number): boolean {
    if (ipRequestsMap.size > MAX_TRACKED_KEYS) {
        const cutoff = now - RATE_LIMIT_WINDOW_MS;
        for (const [key, timestamps] of ipRequestsMap.entries()) {
            const recent = timestamps.filter((t) => t > cutoff);
            if (recent.length === 0) {
                ipRequestsMap.delete(key);
            } else {
                ipRequestsMap.set(key, recent);
            }
        }
    }

    const cutoff = now - RATE_LIMIT_WINDOW_MS;
    const recent = (ipRequestsMap.get(ip) || []).filter((t) => t > cutoff);
    if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
        ipRequestsMap.set(ip, recent);
        return true;
    }
    recent.push(now);
    ipRequestsMap.set(ip, recent);
    return false;
}

async function isRateLimited(ip: string, now: number): Promise<boolean> {
    const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
    const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

    if (upstashUrl && upstashToken) {
        try {
            const key = `fsg:rl:notify:${ip}`;
            const res = await fetch(`${upstashUrl.replace(/\/$/, '')}/pipeline`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${upstashToken}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify([
                    ['INCR', key],
                    ['EXPIRE', key, String(RATE_LIMIT_WINDOW_SEC), 'NX'],
                ]),
                signal: AbortSignal.timeout(2500),
            });

            if (res.ok) {
                const results = (await res.json()) as Array<{ result?: unknown }>;
                const count = Number(results?.[0]?.result);
                if (Number.isFinite(count)) {
                    return count > RATE_LIMIT_MAX_REQUESTS;
                }
            }
        } catch (rlErr) {
            console.warn('Upstash rate limit fallback to memory:', rlErr);
        }
    }

    return isMemoryRateLimited(ip, now);
}

function isMemoryDuplicate(dedupeKey: string, now: number): boolean {
    if (recentSubmissionsMap.size > MAX_TRACKED_KEYS) {
        const cutoff = now - DEDUPE_WINDOW_MS;
        for (const [k, ts] of recentSubmissionsMap.entries()) {
            if (ts <= cutoff) recentSubmissionsMap.delete(k);
        }
    }
    const existing = recentSubmissionsMap.get(dedupeKey);
    return Boolean(existing && now - existing < DEDUPE_WINDOW_MS);
}

function recordSubmission(dedupeKey: string, now: number): void {
    recentSubmissionsMap.set(dedupeKey, now);
}

async function verifyTurnstileToken(token: unknown, remoteIp: string): Promise<boolean> {
    const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
    if (!secret) return true;

    if (typeof token !== 'string' || !token.trim()) {
        return false;
    }

    try {
        const body = new URLSearchParams({
            secret,
            response: token.trim(),
            ...(remoteIp !== 'unknown' ? { remoteip: remoteIp } : {}),
        });

        const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: body.toString(),
            signal: AbortSignal.timeout(4000),
        });

        if (!res.ok) return false;
        const outcome = (await res.json()) as { success?: boolean };
        return outcome.success === true;
    } catch (err) {
        console.error('Turnstile verification error:', err);
        return false;
    }
}

function getClientIp(request: Request): string {
    const forwarded = request.headers.get('x-forwarded-for');
    if (forwarded) {
        const first = forwarded.split(',')[0]?.trim();
        if (first) return first;
    }
    return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

function cleanStr(value: unknown, maxLen: number): string {
    if (typeof value !== 'string') return '';
    return value.trim().slice(0, maxLen);
}

function cleanNum(value: unknown): number | null {
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim() !== '') {
        const parsed = Number(value);
        if (Number.isFinite(parsed)) return parsed;
    }
    return null;
}

function escapeHtml(input: string): string {
    return input
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function getServerSupabase() {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const key = (
        process.env.SUPABASE_SERVICE_ROLE_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    )?.trim();

    if (!url || !key) return null;
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
    });
}

export async function POST(request: Request) {
    try {
        const now = Date.now();
        const clientIp = getClientIp(request);
        if (await isRateLimited(clientIp, now)) {
            return NextResponse.json(
                { success: false, error: 'Too many requests. Please try again shortly.' },
                { status: 429 }
            );
        }

        let body: unknown;
        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { success: false, error: 'Invalid JSON request payload.' },
                { status: 400 }
            );
        }

        if (!body || typeof body !== 'object') {
            return NextResponse.json(
                { success: false, error: 'Malformed request payload.' },
                { status: 400 }
            );
        }

        const { type, data } = body as { type?: unknown; data?: Record<string, unknown> };

        if (typeof type !== 'string' || !ALLOWED_TYPES.has(type as NotifyType)) {
            return NextResponse.json(
                { success: false, error: 'Unsupported submission type.' },
                { status: 400 }
            );
        }

        if (!data || typeof data !== 'object') {
            return NextResponse.json(
                { success: false, error: 'Missing submission data.' },
                { status: 400 }
            );
        }

        const notifyType = type as NotifyType;

        // Honeypot trap: silently accept bot submissions without writing to DB, CRM, or email
        if (typeof data._hp === 'string' && data._hp.trim().length > 0) {
            return NextResponse.json({ success: true });
        }

        // Enforce explicit PDPA & Terms consent on all 4 submission flows
        if (data.consent_accepted !== true) {
            return NextResponse.json(
                { success: false, error: 'Explicit PDPA & Terms consent is required before submission.' },
                { status: 400 }
            );
        }

        // Optional Cloudflare Turnstile verification when secret key is configured
        const turnstileOk = await verifyTurnstileToken(data.turnstile_token, clientIp);
        if (!turnstileOk) {
            return NextResponse.json(
                { success: false, error: 'Security verification failed. Please refresh and try again.' },
                { status: 400 }
            );
        }

        const policyVersion = cleanStr(data.policy_version, 40) || '2026-12-v1';
        const consentedAt = new Date(now).toISOString();
        const consentAuditTag = `[PDPA Consent ${policyVersion} | ${consentedAt}]`;

        // Extract and validate normalized fields per type
        const brandName = cleanStr(data.brand_name, 200);
        const contactName =
            notifyType === 'investor_lead' || notifyType === 'resale_inquiry'
                ? cleanStr(data.name, 200)
                : cleanStr(data.contact_name, 200);
        const contactEmail =
            notifyType === 'investor_lead' || notifyType === 'resale_inquiry'
                ? cleanStr(data.email, 200)
                : cleanStr(data.contact_email, 200);
        const contactPhone =
            notifyType === 'investor_lead' || notifyType === 'resale_inquiry'
                ? cleanStr(data.phone, 50)
                : cleanStr(data.contact_phone || data.phone, 50);

        if (!contactName) {
            return NextResponse.json(
                { success: false, error: 'Full name is required.' },
                { status: 400 }
            );
        }

        if (!contactEmail || !EMAIL_REGEX.test(contactEmail)) {
            return NextResponse.json(
                { success: false, error: 'A valid email address is required.' },
                { status: 400 }
            );
        }

        if (notifyType !== 'resale_inquiry' && !brandName) {
            return NextResponse.json(
                { success: false, error: 'Brand name is required.' },
                { status: 400 }
            );
        }

        if ((notifyType === 'investor_lead' || notifyType === 'resale_inquiry') && !contactPhone) {
            return NextResponse.json(
                { success: false, error: 'Contact number is required.' },
                { status: 400 }
            );
        }

        const listingTitle = cleanStr(data.listing_title, 200);
        if (notifyType === 'resale_inquiry' && !listingTitle) {
            return NextResponse.json(
                { success: false, error: 'Resale listing title is required.' },
                { status: 400 }
            );
        }

        // Duplicate submission check (memory + optional Supabase lookback)
        const targetEntity = (brandName || listingTitle).toLowerCase();
        const dedupeKey = `${notifyType}:${contactEmail.toLowerCase()}:${targetEntity}`;
        if (isMemoryDuplicate(dedupeKey, now)) {
            return NextResponse.json({
                success: true,
                duplicate: true,
                message: 'Your submission was already received shortly ago.',
            });
        }

        const supabase = getServerSupabase();
        if (
            supabase &&
            (notifyType === 'investor_lead' ||
                notifyType === 'resale_inquiry' ||
                notifyType === 'brand_payment_onboarding')
        ) {
            try {
                const fifteenMinAgoIso = new Date(now - DB_DEDUPE_LOOKBACK_MS).toISOString();
                const lookupBrand = brandName || listingTitle;
                const { data: existingRows } = await supabase
                    .from('crm_lead_payloads')
                    .select('id')
                    .eq('investor_email', contactEmail)
                    .eq('brand_name', lookupBrand)
                    .gte('created_at', fifteenMinAgoIso)
                    .limit(1);

                if (existingRows && existingRows.length > 0) {
                    recordSubmission(dedupeKey, now);
                    return NextResponse.json({
                        success: true,
                        duplicate: true,
                        message: 'Your submission was already received shortly ago.',
                    });
                }
            } catch {
                // Silently fall back to in-memory dedupe if table lacks created_at or RLS forbids read
            }
        }

        // Sanitized contextual fields
        const uen = cleanStr(data.uen, 50);
        const capital = cleanStr(data.capital, 100);
        const timeline = cleanStr(data.timeline, 100);
        const notes = cleanStr(data.notes, 2000);
        const listingId = cleanStr(data.listing_id, 100);
        const locationRegion = cleanStr(data.location_region, 150);
        const askingPriceSgd = cleanNum(data.asking_price_sgd);

        const category = cleanStr(data.category, 120);
        const brandOrigin = cleanStr(data.brand_origin, 120);
        const establishedYear = cleanNum(data.established_year);
        const currentOutlets = cleanNum(data.current_outlets);
        const minCapital = cleanNum(data.min_capital);
        const franchiseFee = cleanNum(data.franchise_fee);
        const royaltyStructure = cleanStr(data.royalty_structure, 200);
        const projectedBreakeven = cleanStr(data.projected_breakeven, 120);
        const projectedPayback = cleanStr(data.projected_payback, 120);
        const projectedRoi = cleanStr(data.projected_roi, 120);
        const brandSummary = cleanStr(data.brand_summary, 2000);

        const paymentMethod = cleanStr(data.payment_method, 40) || 'invoice';
        const transactionId = cleanStr(data.transaction_id, 80);

        let dbSaved = false;
        let crmDelivered = false;
        let emailSent = false;

        // ==================================================
        // 1. SERVER-SIDE SUPABASE PERSISTENCE
        // ==================================================
        if (supabase) {
            try {
                if (notifyType === 'investor_lead') {
                    const combinedNotes = [notes, consentAuditTag].filter(Boolean).join('\n\n');
                    const { error: dbError } = await supabase.from('crm_lead_payloads').insert([
                        {
                            brand_name: brandName,
                            investor_name: contactName,
                            investor_email: contactEmail,
                            investor_phone: contactPhone,
                            available_capital: capital || 'Not Specified',
                            target_timeline: timeline || 'Not Specified',
                            custom_notes: combinedNotes,
                        },
                    ]);
                    if (dbError) {
                        console.warn('Supabase investor_lead insert error:', dbError.message);
                    } else {
                        dbSaved = true;
                    }
                } else if (notifyType === 'resale_inquiry') {
                    const resaleHeader = `[RESALE INQUIRY] Listing: ${listingTitle}${listingId ? ` (ID: ${listingId})` : ''}${locationRegion ? ` | Region: ${locationRegion}` : ''}${askingPriceSgd ? ` | Asking: S$${askingPriceSgd.toLocaleString()}` : ''}`;
                    const combinedNotes = [resaleHeader, notes, consentAuditTag].filter(Boolean).join('\n\n');
                    const { error: dbError } = await supabase.from('crm_lead_payloads').insert([
                        {
                            brand_name: brandName || listingTitle,
                            investor_name: contactName,
                            investor_email: contactEmail,
                            investor_phone: contactPhone,
                            available_capital: capital || 'Not Specified',
                            target_timeline: timeline || 'Not Specified',
                            custom_notes: combinedNotes,
                        },
                    ]);
                    if (dbError) {
                        console.warn('Supabase resale_inquiry insert error:', dbError.message);
                    } else {
                        dbSaved = true;
                    }
                } else if (notifyType === 'brand_payment_onboarding') {
                    const onboardingNotes = `[PARTNER ONBOARDING PENDING PAYMENT VERIFICATION] Ref: ${transactionId || 'N/A'} | Method: ${paymentMethod} | UEN: ${uen || 'N/A'}\n\n${consentAuditTag}`;
                    const { error: dbError } = await supabase.from('crm_lead_payloads').insert([
                        {
                            brand_name: brandName,
                            investor_name: contactName,
                            investor_email: contactEmail,
                            investor_phone: contactPhone || 'Not Provided',
                            available_capital: 'S$600/yr Featured Partner',
                            target_timeline:
                                paymentMethod === 'paynow'
                                    ? 'PayNow Verification'
                                    : 'Corporate Invoice Net 14',
                            custom_notes: onboardingNotes,
                        },
                    ]);
                    if (dbError) {
                        console.warn('Supabase brand_payment_onboarding insert error:', dbError.message);
                    } else {
                        dbSaved = true;
                    }
                } else if (notifyType === 'franchisor_application') {
                    const summaryWithConsent = [brandSummary, consentAuditTag].filter(Boolean).join('\n\n');
                    const { error: dbError } = await supabase.from('crm_franchise_applications').insert([
                        {
                            brand_name: brandName,
                            uen: uen || 'Pending',
                            category: category || 'Other',
                            brand_origin: brandOrigin || 'Singapore',
                            established_year: establishedYear ? Math.trunc(establishedYear) : null,
                            current_outlets: currentOutlets ? Math.trunc(currentOutlets) : 1,
                            min_capital_sgd: minCapital,
                            franchise_fee_sgd: franchiseFee,
                            royalty_fee_text: royaltyStructure || 'On Application',
                            projected_breakeven_text: projectedBreakeven,
                            projected_payback_text: projectedPayback,
                            projected_roi_text: projectedRoi,
                            description: summaryWithConsent,
                            contact_name: contactName,
                            contact_email: contactEmail,
                        },
                    ]);
                    if (dbError) {
                        console.warn('Supabase franchisor_application insert error:', dbError.message);
                    } else {
                        dbSaved = true;
                    }
                }
            } catch (dbErr) {
                console.warn('Supabase server persistence exception:', dbErr);
            }
        }

        // ==================================================
        // 2. OPTIONAL EXTERNAL CRM WEBHOOK (ENV-CONFIGURED ONLY)
        // ==================================================
        const crmUrl = process.env.CRM_WEBHOOK_URL?.trim();
        if (crmUrl) {
            try {
                const crmTenantId = process.env.CRM_TENANT_ID?.trim();
                const crmTenantKey = process.env.CRM_TENANT_KEY?.trim();

                const crmPayload: Record<string, unknown> = {
                    ...(crmTenantId ? { tenant_id: crmTenantId } : {}),
                    name: contactName,
                    email: contactEmail,
                    phone: contactPhone || 'Not Provided',
                    brand_name: brandName || listingTitle || undefined,
                    web_source: 'www.franchise.sg',
                    pipeline_stage:
                        notifyType === 'brand_payment_onboarding'
                            ? 'pending_payment_verification'
                            : 'lead_prospect',
                    status:
                        notifyType === 'brand_payment_onboarding'
                            ? 'pending_verification'
                            : 'new',
                    notes:
                        notifyType === 'brand_payment_onboarding'
                            ? `[Partner Onboarding Pending Payment Verification] Ref: ${transactionId} | Method: ${paymentMethod} | ${consentAuditTag}`
                            : notifyType === 'resale_inquiry'
                              ? `[Resale Inquiry: ${listingTitle}] ${notes} ${consentAuditTag}`.trim()
                              : [notes || brandSummary, consentAuditTag].filter(Boolean).join(' '),
                };

                const headers: Record<string, string> = {
                    'Content-Type': 'application/json',
                    'User-Agent': 'FranchiseSG-Webhook-Dispatcher/2.0',
                };
                if (crmTenantKey) {
                    headers['x-tenant-key'] = crmTenantKey;
                }

                const crmResponse = await fetch(crmUrl, {
                    method: 'POST',
                    headers,
                    body: JSON.stringify(crmPayload),
                    signal: AbortSignal.timeout(8000),
                });

                if (crmResponse.ok) {
                    crmDelivered = true;
                } else {
                    console.warn(
                        `CRM Webhook responded with status: ${crmResponse.status} ${crmResponse.statusText}`
                    );
                }
            } catch (crmError) {
                console.error('CRM Webhook Dispatch Error:', crmError);
            }
        }

        // ==================================================
        // 3. RESEND EMAIL NOTIFICATION DISPATCH
        // ==================================================
        const apiKey = process.env.RESEND_API_KEY?.trim();
        if (apiKey && !apiKey.includes('YOUR_SECRET_API_KEY_HERE')) {
            const fromEmail =
                process.env.RESEND_FROM_EMAIL?.trim() || 'Franchise.sg <onboarding@resend.dev>';
            const toEmail =
                process.env.NOTIFY_RECIPIENT_EMAIL?.trim() || 'fredtan@ftsynergist.com';

            const safeBrand = escapeHtml(brandName);
            const safeName = escapeHtml(contactName);
            const safeEmail = escapeHtml(contactEmail);
            const safePhone = escapeHtml(contactPhone || 'Not Provided');
            const safeNotes = escapeHtml(notes || 'None provided.');
            const safeConsent = escapeHtml(consentAuditTag);

            let emailSubject = '';
            let emailHtml = '';

            if (notifyType === 'brand_payment_onboarding') {
                const safeUen = escapeHtml(uen || 'N/A');
                const safeMethod = escapeHtml(paymentMethod.toUpperCase());
                const safeTx = escapeHtml(transactionId || 'N/A');
                const safeBillingStatus =
                    paymentMethod === 'paynow'
                        ? 'Pending PayNow Transfer Verification'
                        : 'Pending Corporate Invoice Issuance & Settlement (Net 14)';

                emailSubject = `Partner Onboarding Logged (Pending Payment Verification): ${brandName}`;
                emailHtml = `
                    <div style="font-family: sans-serif; padding: 20px; color: #0f172a;">
                        <h2 style="color: #0d9488; margin-bottom: 4px;">Featured Partner Onboarding Request Logged</h2>
                        <p style="color: #475569; font-size: 14px;"><strong>${safeBrand}</strong> submitted an onboarding request for the S$600/year Featured Brand Partner placement. <strong>Status: Pending Payment Verification.</strong></p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Brand Name:</strong> ${safeBrand}</p>
                        <p><strong>Authorized Officer:</strong> ${safeName}</p>
                        <p><strong>Corporate Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
                        <p><strong>Contact Phone:</strong> ${safePhone}</p>
                        <p><strong>Singapore UEN:</strong> ${safeUen}</p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Payment Method Selected:</strong> ${safeMethod}</p>
                        <p><strong>Verification Status:</strong> ${escapeHtml(safeBillingStatus)}</p>
                        <p><strong>Amount:</strong> S$600.00 Net (Annual Placement)</p>
                        <p><strong>Reference Code:</strong> <code>${safeTx}</code></p>
                        <p style="font-size: 12px; color: #64748b;">${safeConsent}</p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p style="background: #fef3c7; padding: 12px; border-radius: 8px; color: #92400e;">
                            <strong>Action Required:</strong> Verify funds receipt or issue corporate tax invoice to ${safeEmail} before enabling Featured Brand Partner placement.
                        </p>
                    </div>
                `;
            } else if (notifyType === 'resale_inquiry') {
                const safeListingTitle = escapeHtml(listingTitle);
                const safeRegion = escapeHtml(locationRegion || 'Singapore');
                const safeCapital = escapeHtml(capital || 'Not Specified');
                const safeTimeline = escapeHtml(timeline || 'Not Specified');
                const safeAsking =
                    askingPriceSgd !== null ? `S$${askingPriceSgd.toLocaleString()}` : 'On Application';

                emailSubject = `New Franchise Resale Enquiry: ${listingTitle}`;
                emailHtml = `
                    <div style="font-family: sans-serif; padding: 20px; color: #0f172a;">
                        <h2 style="color: #0d9488; margin-bottom: 4px;">New Franchise Resale Financial Pack Request</h2>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Resale Listing:</strong> ${safeListingTitle}</p>
                        <p><strong>Brand:</strong> ${safeBrand || safeListingTitle}</p>
                        <p><strong>Region:</strong> ${safeRegion}</p>
                        <p><strong>Asking Price:</strong> ${escapeHtml(safeAsking)}</p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Prospective Buyer Name:</strong> ${safeName}</p>
                        <p><strong>Buyer Phone:</strong> ${safePhone}</p>
                        <p><strong>Buyer Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
                        <p><strong>Liquid Capital Allocation:</strong> ${safeCapital}</p>
                        <p><strong>Target Acquisition Timeline:</strong> ${safeTimeline}</p>
                        <p style="background: #f8fafc; padding: 12px; border-radius: 8px;"><strong>Notes:</strong><br/>${safeNotes}</p>
                        <p style="font-size: 12px; color: #64748b;">${safeConsent}</p>
                    </div>
                `;
            } else if (notifyType === 'franchisor_application') {
                emailSubject = `New Franchisor Registration: ${brandName}`;
                emailHtml = `
                    <div style="font-family: sans-serif; padding: 20px; color: #0f172a;">
                        <h2 style="color: #0d9488; margin-bottom: 4px;">New Franchisor Profile Submitted for Review</h2>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Brand / Corporate Name:</strong> ${safeBrand}</p>
                        <p><strong>Singapore UEN:</strong> ${escapeHtml(uen || 'N/A')}</p>
                        <p><strong>Business Category:</strong> ${escapeHtml(category || 'N/A')}</p>
                        <p><strong>Brand Origin:</strong> ${escapeHtml(brandOrigin || 'Singapore')}</p>
                        <p><strong>Year Established:</strong> ${establishedYear ?? 'N/A'}</p>
                        <p><strong>Active Outlets:</strong> ${currentOutlets ?? 'N/A'}</p>
                        <p><strong>Minimum Investment Capital Required:</strong> S$${Number(minCapital || 0).toLocaleString()}</p>
                        <p><strong>Initial Upfront Franchise Fee:</strong> S$${Number(franchiseFee || 0).toLocaleString()}</p>
                        <p><strong>Ongoing Monthly Royalty Structure:</strong> ${escapeHtml(royaltyStructure || 'N/A')}</p>
                        <p style="background: #f8fafc; padding: 12px; border-radius: 8px;"><strong>Brand Summary:</strong><br/>${escapeHtml(brandSummary || 'None provided.')}</p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Authorized Contact Officer:</strong> ${safeName}</p>
                        <p><strong>Official Corporate Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
                        <p style="font-size: 12px; color: #64748b;">${safeConsent}</p>
                    </div>
                `;
            } else {
                const safeCapital = escapeHtml(capital || 'Not Specified');
                const safeTimeline = escapeHtml(timeline || 'Not Specified');
                emailSubject = `New FDD Information Request: ${brandName}`;
                emailHtml = `
                    <div style="font-family: sans-serif; padding: 20px; color: #0f172a;">
                        <h2 style="color: #0d9488; margin-bottom: 4px;">New Franchisee Enquiry Captured</h2>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Target Franchise Brand:</strong> ${safeBrand}</p>
                        <p><strong>Prospective Investor Name:</strong> ${safeName}</p>
                        <p><strong>Investor Direct Line:</strong> ${safePhone}</p>
                        <p><strong>Investor Direct Email:</strong> <a href="mailto:${safeEmail}">${safeEmail}</a></p>
                        <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
                        <p><strong>Liquid Capital Allocation:</strong> ${safeCapital}</p>
                        <p><strong>Target Deployment Timeline:</strong> ${safeTimeline}</p>
                        <p style="background: #f8fafc; padding: 12px; border-radius: 8px;"><strong>Custom Queries / Intent Notes:</strong><br/>${safeNotes}</p>
                        <p style="font-size: 12px; color: #64748b;">${safeConsent}</p>
                    </div>
                `;
            }

            try {
                const resend = new Resend(apiKey);
                const { error: resendError } = await resend.emails.send({
                    from: fromEmail,
                    to: toEmail,
                    subject: emailSubject,
                    html: emailHtml,
                });
                if (resendError) {
                    console.error('Resend API Error:', resendError);
                } else {
                    emailSent = true;
                }
            } catch (resendErr) {
                console.error('Resend Dispatch Exception:', resendErr);
            }
        }

        // Fail-loud guarantee: never pretend success if zero sinks recorded the submission
        if (!dbSaved && !emailSent && !crmDelivered) {
            return NextResponse.json(
                {
                    success: false,
                    error: 'We could not record your submission right now. Please try again shortly or email partners@franchise.sg.',
                },
                { status: 503 }
            );
        }

        recordSubmission(dedupeKey, now);

        return NextResponse.json({
            success: true,
            message: 'Submission recorded successfully.',
        });
    } catch (error: unknown) {
        console.error('API Router Notify Failure:', error);
        return NextResponse.json(
            { success: false, error: 'Unable to process submission right now. Please try again.' },
            { status: 500 }
        );
    }
}
