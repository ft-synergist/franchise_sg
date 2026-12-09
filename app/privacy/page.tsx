import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Privacy & PDPA Policy | Franchise.sg',
    description:
        'Singapore Personal Data Protection Act (PDPA) Privacy Policy for Franchise.sg covering investor FDD enquiries, resale enquiries, franchisor onboarding, and consent records.',
    alternates: {
        canonical: 'https://www.franchise.sg/privacy',
    },
    openGraph: {
        title: 'Privacy & PDPA Policy | Franchise.sg',
        description:
            'How Franchise.sg collects, uses, stores, and protects personal data under Singapore PDPA 2012.',
        url: 'https://www.franchise.sg/privacy',
        siteName: 'Franchise.sg',
        locale: 'en_SG',
        type: 'website',
    },
};

const privacySchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://www.franchise.sg/privacy/#webpage',
    url: 'https://www.franchise.sg/privacy',
    name: 'Privacy & PDPA Policy | Franchise.sg',
    description:
        'Singapore Personal Data Protection Act (PDPA 2012) Privacy Policy for Franchise.sg.',
    isPartOf: {
        '@id': 'https://www.franchise.sg/#website',
    },
};

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(privacySchema) }}
            />

            <header className="bg-gradient-to-r from-teal-900 via-slate-950 to-slate-950 text-white py-16 px-6 border-b border-slate-800">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/30 px-3 py-1 rounded-full mb-5">
                        <span className="w-2 h-2 rounded-full bg-teal-400"></span>
                        <span className="text-xs font-semibold text-teal-300 uppercase tracking-wider">
                            Singapore PDPA Governance
                        </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                        Privacy &amp; PDPA Policy
                    </h1>
                    <p className="text-slate-300 mt-3 text-sm sm:text-base max-w-2xl">
                        Policy Version: <strong>2026-12-v1</strong> &middot; Last Updated: 9 December 2026
                    </p>
                    <div className="mt-6 flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider">
                        <Link href="/" className="text-teal-400 hover:text-teal-300 transition-colors">
                            &larr; Return to Directory
                        </Link>
                        <Link href="/terms" className="text-slate-300 hover:text-white transition-colors">
                            Terms &amp; Verification Policy &rarr;
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12 space-y-8 text-sm text-slate-700 leading-relaxed">
                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">1. Overview &amp; Scope</h2>
                    <p>
                        Franchise.sg (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;the Platform&rdquo;) is committed to safeguarding personal data in compliance with the <strong>Singapore Personal Data Protection Act 2012 (PDPA)</strong>. This Policy explains what personal data we collect when you browse our directory, submit a Franchise Disclosure Document (FDD) or resale enquiry, register a franchise brand, or onboard as a partner.
                    </p>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">2. Personal Data We Collect</h2>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>
                            <strong>Prospective Franchisee &amp; Resale Enquiries:</strong> Full name, email address, contact number, declared liquid capital band, target deployment timeline, and enquiry notes submitted on brand profiles or <code>/for-sale</code> resale listings.
                        </li>
                        <li>
                            <strong>Franchisor &amp; Partner Onboarding:</strong> Authorized representative name, corporate email, contact number, brand details, Singapore UEN / business registration details, and billing preferences submitted via <code>/apply</code> or <code>/checkout</code>.
                        </li>
                        <li>
                            <strong>Technical &amp; Usage Telemetry:</strong> Privacy-respecting page view, filter interaction, and conversion events (if analytics providers are enabled) used to measure directory performance and improve discovery quality.
                        </li>
                    </ul>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">3. Purpose of Collection &amp; Third-Party Disclosure</h2>
                    <p>We collect and use personal data strictly for the purposes to which you explicitly consent at the point of submission:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>
                            <strong>Franchisor &amp; Resale Introductions:</strong> When you request an FDD pack or resale financial statements, we record your PDPA consent timestamp and share your enquiry details only with the specific franchisor, authorized brand representative, or resale seller/broker you enquired about (or Franchise.sg&apos;s onboarding coordination desk where a brand has not yet enabled self-serve routing).
                        </li>
                        <li>
                            <strong>Brand Directory Verification &amp; Billing:</strong> To verify UEN/franchise eligibility, maintain directory accuracy, issue corporate invoices or verify PayNow transfers, and manage Featured Partner placements.
                        </li>
                        <li>
                            <strong>No Unauthorised Resale of Contact Lists:</strong> We do not sell your personal contact details to unrelated mass-marketing lists.
                        </li>
                    </ul>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">4. Independent Editorial &amp; Advisory Separation</h2>
                    <p>
                        Franchise.sg operates as an independent franchise discovery and market intelligence portal. Certain editorial insights and optional advisory links reference independent contributors and partner firms (such as FT Synergist or Growing Beyond Borders). Submitting a general brand FDD request or resale enquiry on Franchise.sg does not automatically enroll you into third-party consulting retainers unless you separately choose to submit an external request (such as a GoBusiness IP Grow FormSG consultation).
                    </p>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">5. Retention, Security &amp; Your PDPA Rights</h2>
                    <p>
                        We retain personal data only for as long as necessary to fulfil the enquiry, verification, billing, or legal compliance purpose (typically up to 24 months for inactive enquiries unless deletion is requested earlier). All form submissions pass through validated server-side handlers with transport encryption.
                    </p>
                    <p>
                        Under the PDPA, you have the right to request access to, correction of, or withdrawal of consent for your personal data held by us at any time.
                    </p>
                    <p>
                        <strong>Infrastructure &amp; Sub-Processors:</strong> Platform operations rely on cloud infrastructure and technical processors including Vercel (edge hosting), Supabase (PostgreSQL database storage), Resend (transactional notification delivery), Cloudflare Turnstile (anti-bot protection when enabled), and an optional CRM lead-management webhook where explicitly configured for internal operations coordination.
                    </p>
                </section>

                <section className="bg-teal-950 text-white rounded-2xl p-6 sm:p-8 space-y-2">
                    <h2 className="text-lg font-black">6. Data Protection Officer (DPO) Contact</h2>
                    <p className="text-slate-300">
                        For PDPA access requests, corrections, or consent withdrawal notices, please contact our designated Data Protection Officer:
                    </p>
                    <p className="text-teal-300 font-semibold">
                        Email:{' '}
                        <a href="mailto:dpo@franchise.sg" className="underline hover:text-white">
                            dpo@franchise.sg
                        </a>
                    </p>
                    <p className="text-xs text-slate-400">
                        Interim PDPA &amp; compliance administration handled by Franchise.sg Operations (Singapore).
                    </p>
                </section>
            </main>
        </div>
    );
}
