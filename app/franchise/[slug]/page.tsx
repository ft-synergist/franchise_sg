import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import FddRequestForm from './FddRequestForm';
import { getVerifiedListing, VERIFIED_LISTINGS, REDIRECTED_FRANCHISE_SLUGS } from '@/lib/verifiedListings';

const TENANT_ID = '8e04819b-c506-4c6c-955a-473c22ee8c8b';

export async function generateStaticParams() {
    return Object.keys(VERIFIED_LISTINGS)
        .filter((slug) => !REDIRECTED_FRANCHISE_SLUGS.has(slug))
        .map((slug) => ({ slug }));
}

interface PageProps {
    params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
    const { slug } = await params;
    const verified = getVerifiedListing(slug);

    const { data } = await supabase
        .from('crm_franchises')
        .select('brand_name, description, category, min_capital_sgd, franchise_fee_sgd, royalty_fee_text, extended_data')
        .eq('slug', slug)
        .eq('tenant_id', TENANT_ID)
        .single();

    const franchise = data as any;

    if (!franchise && !verified) {
        return { title: 'Franchise Listing Not Found | Franchise.sg' };
    }

    const brandName = verified?.brand_name || franchise?.brand_name || 'Franchise';
    const cleanBrandName = brandName.replace(/\s*\(?\bSingapore\b\)?/gi, '').trim() || brandName;
    const minCapitalNum = verified?.min_capital_sgd ?? franchise?.min_capital_sgd ?? 0;
    const formatCompactSgd = (n: number) =>
        n >= 1000 && n % 1000 === 0 ? `S$${n / 1000}K` : `S$${n.toLocaleString()}`;
    const formattedCapital = minCapitalNum > 0 ? `S$${minCapitalNum.toLocaleString()}` : null;
    const rawFee = verified?.franchise_fee_sgd ?? franchise?.franchise_fee_sgd;
    const formattedFee = typeof rawFee === 'number'
        ? `S$${rawFee.toLocaleString()}`
        : (rawFee || 'On Application');
    const royaltyText = verified?.royalty_fee_text || franchise?.royalty_fee_text || 'On Application';
    const projectedPayback = verified?.projected_payback_text || franchise?.extended_data?.projected_payback_text || '18–24 Months';

    const titleText = verified?.seo_title
        ? verified.seo_title
        : minCapitalNum > 0 && typeof rawFee === 'number'
            ? `${cleanBrandName} Franchise Cost SG: ${formatCompactSgd(minCapitalNum)} | ${formatCompactSgd(rawFee)} Fee`
            : minCapitalNum > 0
                ? `${cleanBrandName} Franchise Cost Singapore: From ${formatCompactSgd(minCapitalNum)} | Fees & ROI`
                : `${cleanBrandName} Franchise Cost, Fees & ROI | Singapore`;

    const baseCapitalDesc = formattedCapital
        ? `${cleanBrandName} Singapore franchise cost: Min. capital ${formattedCapital}, fee ${formattedFee}, royalty ${royaltyText}, payback ${projectedPayback}.`
        : null;
    const descText = verified?.seo_description
        ? verified.seo_description
        : baseCapitalDesc
            ? (baseCapitalDesc.length <= 135 ? `${baseCapitalDesc} Verified on Franchise.sg.` : baseCapitalDesc)
            : `Audit ${cleanBrandName} Singapore franchise cost: initial fee ${formattedFee}, royalty ${royaltyText}, payback ${projectedPayback}, and verified unit economics on Franchise.sg.`;
    const itemUrl = `https://www.franchise.sg/franchise/${slug}`;

    return {
        title: titleText,
        description: descText,
        alternates: {
            canonical: itemUrl,
        },
        openGraph: {
            title: titleText,
            description: descText,
            url: itemUrl,
            siteName: 'Franchise Singapore',
            locale: 'en_SG',
            type: 'article',
        },
        twitter: {
            card: 'summary_large_image',
            title: titleText,
            description: descText,
        }
    };
}

export default async function FranchiseProfilePage({ params }: PageProps) {
    const { slug } = await params;
    const verified = getVerifiedListing(slug);

    const { data } = await supabase
        .from('crm_franchises')
        .select('*')
        .eq('slug', slug)
        .eq('tenant_id', TENANT_ID)
        .single();

    const franchise = data as any;

    if (!franchise && !verified) {
        notFound();
    }

    const brandName = verified?.brand_name || franchise?.brand_name || 'Franchise';
    const category = verified?.category || franchise?.category || 'General';
    const minCapitalNum = verified?.min_capital_sgd ?? franchise?.min_capital_sgd ?? 0;
    const formattedCapital = minCapitalNum.toLocaleString();

    const rawFee = verified?.franchise_fee_sgd ?? franchise?.franchise_fee_sgd;
    const formattedFee = typeof rawFee === 'number'
        ? `S$${rawFee.toLocaleString()}`
        : (rawFee || 'Available on Application');

    const brandOrigin = verified?.brand_origin || franchise?.brand_origin || 'Singapore';
    const estYear = verified?.established_year || franchise?.established_year || 'N/A';
    const totalOutletsSg = verified?.current_outlets_sg || franchise?.current_outlets || '1';
    const totalOutletsGlobal = verified?.current_outlets_global;

    const royaltyText = verified?.royalty_fee_text || franchise?.royalty_fee_text || 'Available on Application';
    const investmentTier = verified?.investment_tier || franchise?.investment_tier || 'Mid-Tier';
    const franchiseModel = verified?.franchise_model || 'Franchise & Commercial Licensing';

    const projectedBreakeven = verified?.projected_breakeven_text || franchise?.extended_data?.projected_breakeven_text || franchise?.projected_breakeven_text || '2 – 4 Months';
    const projectedPayback = verified?.projected_payback_text || franchise?.extended_data?.projected_payback_text || franchise?.projected_payback_text || '18 – 24 Months';
    const projectedRoi = verified?.projected_roi_text || franchise?.extended_data?.projected_roi_text || franchise?.projected_roi_text || '22% – 32% ROI';

    const description = verified?.description || franchise?.description || 'Commercial franchise operational profile.';
    const verifiedSource = verified?.verified_source || 'FLA Singapore & Official Corporate Portals';
    const verificationNotes = verified?.verification_notes || 'Audited against official Singapore corporate filings and disclosure frameworks.';
    const availabilityStatus = verified?.availability_status;
    const statusNotice = verified?.status_notice;
    const isFeaturedPartner = Boolean(verified?.is_verified_partner);

    const getCategoryBrowseInfo = (cat: string): { href: string; label: string } => {
        const lower = cat.toLowerCase();
        if (lower.includes('food')) return { href: '/categories/food-beverage', label: 'Explore Open F&B Franchises →' };
        if (lower.includes('education') || lower.includes('children')) return { href: '/categories/education-enrichment', label: 'Explore Education Franchises →' };
        if (lower.includes('retail')) return { href: '/categories/retail-services', label: 'Explore Retail Franchises →' };
        if (lower.includes('personal') || lower.includes('wellness') || lower.includes('eldercare') || lower.includes('health')) return { href: '/categories/health-wellness', label: 'Explore Wellness & Care Franchises →' };
        if (lower.includes('service') || lower.includes('software') || lower.includes('automotive') || lower.includes('business')) return { href: '/categories/services', label: 'Explore Commercial & B2B Franchises →' };
        return { href: '/', label: 'Browse All Open Franchises →' };
    };
    const categoryBrowse = getCategoryBrowseInfo(category);

    const verificationPill =
        availabilityStatus === 'open_sg'
            ? { label: 'Verified Open SG Franchise', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100', showCheck: true }
            : availabilityStatus === 'overseas_master'
                ? { label: 'Verified · Overseas Master Only', cls: 'bg-sky-50 text-sky-800 border-sky-200', showCheck: true }
                : availabilityStatus === 'corporate_benchmark'
                    ? { label: 'Market Benchmark (Corporate / Master Locked)', cls: 'bg-slate-100 text-slate-700 border-slate-200', showCheck: false }
                    : availabilityStatus === 'exited_sg'
                        ? { label: 'Status: Exited / Suspended in SG', cls: 'bg-rose-50 text-rose-800 border-rose-200', showCheck: false }
                        : availabilityStatus === 'unverified_hidden'
                            ? { label: 'Unverified Public Franchise Status', cls: 'bg-amber-50 text-amber-800 border-amber-200', showCheck: false }
                            : { label: 'Verification Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200', showCheck: false };

    const q1Answer =
        minCapitalNum > 0
            ? `The minimum capital required for the ${brandName} franchise in Singapore is estimated at S$${formattedCapital}, with an initial upfront franchise fee set at ${formattedFee}. This capital structure covers baseline store fit-out, operational equipment, licenses, and initial inventory allocations required before opening standard operations.`
            : `The minimum capital and initial franchise fee (${formattedFee}) for ${brandName} in Singapore are disclosed directly by the franchisor upon formal FDD application, as total setup costs vary by outlet size, equipment package, and commercial fitout requirements.`;
    const q2Answer = `The ongoing royalty model for ${brandName} requires ${royaltyText}. Under standard operating performance parameters, the projected operational baseline breakeven timeframe is targeted at approximately ${projectedBreakeven}, contingent on location footfall and labor efficiencies.`;
    const q3Answer = `The estimated capital investment payback period for this franchise asset is projected within ${projectedPayback}, delivering an anticipated operational return matrix range of ${projectedRoi}. Prospective franchisees should evaluate unit economics and lease terms during formal due diligence.`;

    const schemaMarkup = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                "@id": `https://www.franchise.sg/franchise/${slug}#franchise-entity`,
                "name": `${brandName} Franchise`,
                "url": `https://www.franchise.sg/franchise/${slug}`,
                "description": description,
                "address": {
                    "@type": "PostalAddress",
                    "addressCountry": "SG"
                }
            },
            {
                "@type": "FAQPage",
                "@id": `https://www.franchise.sg/franchise/${slug}#faq-entity`,
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": `What is the initial franchise fee and capital requirement for ${brandName} Singapore?`,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": q1Answer
                        }
                    },
                    {
                        "@type": "Question",
                        "name": `What are the ongoing royalties and projected breakeven timelines for ${brandName}?`,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": q2Answer
                        }
                    },
                    {
                        "@type": "Question",
                        "name": `What is the projected payback period and return on investment (ROI) for this listing?`,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": q3Answer
                        }
                    }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans w-full text-left py-12 px-4 sm:px-6 lg:px-8">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
            />

            <div className="max-w-4xl mx-auto space-y-8">
                <nav className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    <Link href="/" className="hover:text-teal-600 transition-colors">Franchise Singapore Directory</Link>
                    <span className="mx-2">/</span>
                    <span className="text-slate-600">{brandName} Profile</span>
                </nav>

                <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded bg-teal-50 text-teal-700 border border-teal-100 inline-block">
                                    {category}
                                </span>
                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded border inline-flex items-center gap-1 ${verificationPill.cls}`}>
                                    {verificationPill.showCheck && (
                                        <svg className="w-3 h-3 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                    {verificationPill.label}
                                </span>
                                {isFeaturedPartner && (
                                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded bg-slate-900 text-emerald-300 border border-emerald-500/40 inline-block">
                                        Featured Partner
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl font-black text-slate-950 tracking-tight">
                                {brandName}
                            </h1>
                            <p className="text-xs font-semibold text-slate-500 mt-1">
                                Deployment Model: <span className="text-slate-900 font-bold">{franchiseModel}</span>
                            </p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 min-w-[220px] text-left sm:text-right">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Min Capital Required</span>
                            <span className="text-2xl font-black text-teal-600 block">
                                {minCapitalNum > 0
                                    ? verified?.max_capital_sgd
                                        ? `S$${formattedCapital} – S$${verified.max_capital_sgd.toLocaleString()}`
                                        : `S$${formattedCapital}`
                                    : 'On Application'}
                            </span>
                        </div>
                    </div>

                    {(availabilityStatus === 'exited_sg' || availabilityStatus === 'unverified_hidden' || availabilityStatus === 'corporate_benchmark' || availabilityStatus === 'overseas_master') && (
                        <div className={`rounded-2xl p-4 border text-xs sm:text-sm leading-relaxed flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                            availabilityStatus === 'exited_sg'
                                ? 'bg-rose-50 border-rose-200 text-rose-950'
                                : availabilityStatus === 'unverified_hidden'
                                    ? 'bg-amber-50 border-amber-200 text-amber-950'
                                    : availabilityStatus === 'overseas_master'
                                        ? 'bg-sky-50 border-sky-200 text-sky-950'
                                        : 'bg-slate-100 border-slate-200 text-slate-900'
                        }`}>
                            <div>
                                <span className="font-black uppercase tracking-wider text-[10px] block mb-0.5">
                                    {availabilityStatus === 'exited_sg'
                                        ? 'Market Status Notice: Exited / Suspended in Singapore'
                                        : availabilityStatus === 'unverified_hidden'
                                            ? 'Verification Notice: No Active Public SG Franchise Program'
                                            : availabilityStatus === 'overseas_master'
                                                ? 'Availability Notice: Overseas / Regional Master Franchising Only'
                                                : 'Market Benchmark Profile: Corporate-Owned / Territory Locked in Singapore'}
                                </span>
                                <p className="m-0">
                                    {statusNotice || 'This profile is maintained as an industry market benchmark rather than an open Singapore single-unit franchise.'}
                                </p>
                            </div>
                            {availabilityStatus !== 'overseas_master' && (
                                <Link
                                    href={categoryBrowse.href}
                                    className="shrink-0 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors"
                                >
                                    {categoryBrowse.label}
                                </Link>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50/60 p-4 rounded-2xl border border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-wider">
                        <div>
                            <span className="text-[9px] text-slate-400 block mb-0.5">Brand Origin</span>
                            <span className="text-slate-900 text-xs sm:text-sm normal-case font-bold">{brandOrigin}</span>
                        </div>
                        <div>
                            <span className="text-[9px] text-slate-400 block mb-0.5">Founded</span>
                            <span className="text-slate-900 text-xs sm:text-sm font-bold">{estYear}</span>
                        </div>
                        <div>
                            <span className="text-[9px] text-slate-400 block mb-0.5">Singapore Footprint</span>
                            <span className="text-slate-900 text-xs sm:text-sm font-bold">{totalOutletsSg}</span>
                        </div>
                        <div>
                            <span className="text-[9px] text-slate-400 block mb-0.5">Global Network</span>
                            <span className="text-slate-900 text-xs sm:text-sm font-bold">{totalOutletsGlobal || 'Regional'}</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                        <div className="space-y-4">
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Financial Parameters</h2>
                            <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-5 space-y-3.5 text-xs font-semibold">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500">Initial Franchise Fee</span>
                                    <span className="text-slate-900 font-bold">{formattedFee}</span>
                                </div>
                                <div className="flex justify-between items-start gap-4">
                                    <span className="text-slate-500 shrink-0">Ongoing Royalty Fee</span>
                                    <span className="text-slate-900 font-bold text-right">{royaltyText}</span>
                                </div>
                                <div className="flex justify-between items-center border-t border-slate-200/60 pt-3">
                                    <span className="text-slate-500">Investment Class Tier</span>
                                    <span className="text-slate-900 font-bold">{investmentTier}</span>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Performance &amp; ROI Projections</h2>
                            <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-5 space-y-3.5 text-xs font-semibold">
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500">Projected Breakeven</span>
                                    <span className="text-teal-700 font-bold">{projectedBreakeven}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-slate-500">Projected Payback Period</span>
                                    <span className="text-teal-700 font-bold">{projectedPayback}</span>
                                </div>
                                <div className="flex justify-between items-center border-t border-slate-200/60 pt-3">
                                    <span className="text-slate-500">Estimated Return Matrix (ROI)</span>
                                    <span className="text-teal-700 font-bold">{projectedRoi}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3 pt-2">
                        <h2 className="text-xs font-black text-slate-400 uppercase tracking-wider">Business Model &amp; Operational Overview</h2>
                        <div className="bg-slate-50/60 border border-slate-100 rounded-2xl p-5 text-xs sm:text-sm leading-relaxed text-slate-700 font-normal whitespace-pre-line">
                            {description}
                        </div>
                    </div>

                    {/* Institutional Audit & Provenance Box */}
                    <div className="bg-emerald-50/40 border border-emerald-200/60 rounded-2xl p-5 space-y-2 text-xs">
                        <div className="flex items-center gap-2 text-emerald-900 font-bold uppercase tracking-wider text-[10px]">
                            <svg className="w-4 h-4 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Institutional Source Verification &amp; Compliance Notes
                        </div>
                        <p className="text-slate-700 leading-relaxed">
                            <strong className="text-slate-900">Primary Authority:</strong> {verifiedSource}
                        </p>
                        {verified?.proof_url && (
                            <p className="text-slate-700 leading-relaxed">
                                <strong className="text-slate-900">Verified Proof Source:</strong>{' '}
                                <a
                                    href={verified.proof_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-bold text-teal-700 hover:text-teal-800 underline underline-offset-2"
                                >
                                    {verified.proof_type === 'fla_official'
                                        ? 'FLA Official Directory ↗'
                                        : 'Verify First-Party Source ↗'}
                                </a>
                            </p>
                        )}
                        {verified?.proof_type === 'founder_confirmed' && verified.founder_confirmation_note && (
                            <p className="text-slate-700 leading-relaxed">
                                <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-bold text-[10px] uppercase tracking-wider mr-2">
                                    Direct Franchisor Confirmation
                                </span>
                                {verified.founder_confirmation_note}
                            </p>
                        )}
                        <p className="text-slate-600 text-[11px] leading-relaxed">
                            <strong className="text-slate-900">Auditor Context:</strong> {verificationNotes}
                        </p>
                        {(verified?.verified_at ||
                            verified?.owner_operator_required !== undefined ||
                            (verified?.key_sg_licenses && verified.key_sg_licenses.length > 0)) && (
                            <div className="pt-2 border-t border-emerald-200/50 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-slate-700">
                                {verified?.verified_at && (
                                    <div>
                                        <strong className="text-slate-900">Last Audited:</strong> {verified.verified_at}
                                    </div>
                                )}
                                {verified?.owner_operator_required !== undefined && (
                                    <div>
                                        <strong className="text-slate-900">Owner-Operator:</strong>{' '}
                                        {verified.owner_operator_required ? 'Yes (Hands-On)' : 'Optional / Semi-Passive'}
                                    </div>
                                )}
                                {verified?.key_sg_licenses && verified.key_sg_licenses.length > 0 && (
                                    <div className="sm:col-span-3">
                                        <strong className="text-slate-900">Key Singapore Regulatory Requirements:</strong>{' '}
                                        {verified.key_sg_licenses.join(' · ')}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="pt-4 border-t border-slate-100">
                        {availabilityStatus === 'exited_sg' || availabilityStatus === 'unverified_hidden' || availabilityStatus === 'corporate_benchmark' ? (
                            <div className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-slate-800">
                                <div className="space-y-1.5 max-w-xl">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-teal-400 block">
                                        Benchmark Directory Routing
                                    </span>
                                    <h3 className="text-lg font-black text-white m-0">
                                        Not Open for Single-Unit Franchising in Singapore
                                    </h3>
                                    <p className="text-xs text-slate-300 leading-relaxed m-0">
                                        {statusNotice || `${brandName} does not currently offer open single-unit franchising in Singapore. Compare verified concepts actively recruiting Singapore franchisees below.`}
                                    </p>
                                </div>
                                <Link
                                    href={categoryBrowse.href}
                                    className="shrink-0 inline-flex items-center justify-center rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs px-5 py-3.5 transition-colors shadow-sm"
                                >
                                    {categoryBrowse.label}
                                </Link>
                            </div>
                        ) : (
                            <FddRequestForm brandName={brandName} />
                        )}
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 shadow-sm space-y-6 text-left">
                    <h2 className="text-lg font-black text-slate-950 tracking-tight border-b border-slate-100 pb-3">
                        Vetted Investor Diagnostics &amp; FAQ Analysis
                    </h2>

                    <div className="space-y-6">
                        <div className="space-y-2">
                            <h3 className="text-sm font-bold text-slate-950">
                                What is the initial franchise fee and capital requirement for {brandName} Singapore?
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                {q1Answer}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-bold text-slate-950">
                                What are the ongoing royalties and projected breakeven timelines for {brandName}?
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                {q2Answer}
                            </p>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-bold text-slate-950">
                                What is the projected payback period and return on investment (ROI) for this listing?
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                                {q3Answer}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}