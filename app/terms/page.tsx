import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
    title: 'Terms of Use & Verification Policy | Franchise.sg',
    description:
        'Terms of Use, Independent Verification Firewall, Commercial Placement Disclosure, and Governing Law for Franchise.sg.',
    alternates: {
        canonical: 'https://www.franchise.sg/terms',
    },
    openGraph: {
        title: 'Terms of Use & Verification Policy | Franchise.sg',
        description:
            'Platform Terms of Use and clear separation between independent brand verification and paid Featured Partner placement on Franchise.sg.',
        url: 'https://www.franchise.sg/terms',
        siteName: 'Franchise.sg',
        locale: 'en_SG',
        type: 'website',
    },
};

const termsSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': 'https://www.franchise.sg/terms/#webpage',
    url: 'https://www.franchise.sg/terms',
    name: 'Terms of Use & Verification Policy | Franchise.sg',
    description:
        'Terms of Use, Verification Firewall Policy, and legal disclaimers for Franchise.sg.',
    isPartOf: {
        '@id': 'https://www.franchise.sg/#website',
    },
};

export default function TermsOfUsePage() {
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(termsSchema) }}
            />

            <header className="bg-gradient-to-r from-teal-900 via-slate-950 to-slate-950 text-white py-16 px-6 border-b border-slate-800">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/30 px-3 py-1 rounded-full mb-5">
                        <span className="w-2 h-2 rounded-full bg-teal-400"></span>
                        <span className="text-xs font-semibold text-teal-300 uppercase tracking-wider">
                            Platform Governance
                        </span>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                        Terms of Use &amp; Verification Policy
                    </h1>
                    <p className="text-slate-300 mt-3 text-sm sm:text-base max-w-2xl">
                        Policy Version: <strong>2026-12-v1</strong> &middot; Last Updated: 9 December 2026
                    </p>
                    <div className="mt-6 flex flex-wrap gap-4 text-xs font-bold uppercase tracking-wider">
                        <Link href="/" className="text-teal-400 hover:text-teal-300 transition-colors">
                            &larr; Return to Directory
                        </Link>
                        <Link href="/privacy" className="text-slate-300 hover:text-white transition-colors">
                            Privacy &amp; PDPA Policy &rarr;
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-4xl mx-auto px-6 py-12 space-y-8 text-sm text-slate-700 leading-relaxed">
                <section className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-6 sm:p-8 space-y-3">
                    <h2 className="text-lg font-black text-emerald-950">
                        1. Commercial Placement vs. Independent Verification Firewall
                    </h2>
                    <p>
                        Franchise.sg maintains a strict separation between <strong>independent directory verification</strong> and <strong>paid commercial placement</strong>:
                    </p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li>
                            <strong>Independent Verification Status (e.g., &ldquo;Open for SG Franchising&rdquo;, &ldquo;Overseas Master Only&rdquo;, &ldquo;Corporate-Owned Benchmark&rdquo;):</strong> Assessed through publicly documented sources, corporate filings, and official brand disclosures. Verification status <strong>cannot be purchased</strong>.
                        </li>
                        <li>
                            <strong>Featured Brand Partner Placement:</strong> Paid commercial packages provide priority spotlight placement, enhanced profile visibility, and prioritized enquiry routing to participating franchisors. Paying for a Featured Partner package does not alter or guarantee an independent verification outcome or editorial endorsement.
                        </li>
                    </ul>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">2. No Financial, Investment, or Legal Advice</h2>
                    <p>
                        All investment ranges, franchise fees, royalty figures, payback estimates, unit economics analyses, and editorial articles on Franchise.sg are provided strictly for informational and research purposes. Nothing on this Platform constitutes financial, investment, legal, or tax advice.
                    </p>
                    <p>
                        Prospective franchisees and buyers must conduct independent due diligence, review the franchisor&apos;s official Franchise Disclosure Document (FDD) and audited statements directly, inspect commercial lease terms carefully, and seek independent Singapore legal and accounting counsel prior to signing any binding agreement or paying any deposit.
                    </p>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">3. Intellectual Property &amp; Acceptable Use</h2>
                    <p>
                        All structured directory compilations, forensic audits, unit-economics frameworks, editorial copy, and platform software belong to Franchise.sg or its respective contributors. Automated scraping, bulk harvesting of brand profiles or enquiry forms, spam submissions, or unauthorized commercial republication of Franchise.sg datasets is strictly prohibited.
                    </p>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">4. Limitation of Liability</h2>
                    <p>
                        While we apply reasonable care to audit and maintain accurate Singapore and regional franchise records, commercial terms change frequently. Franchise.sg makes no warranty regarding uninterrupted availability or future unit profitability and shall not be liable for indirect or consequential losses arising from third-party franchise or resale transactions.
                    </p>
                </section>

                <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
                    <h2 className="text-lg font-black text-slate-950">5. Governing Law &amp; Jurisdiction</h2>
                    <p>
                        These Terms of Use are governed by and construed in accordance with the laws of the <strong>Republic of Singapore</strong>, and all disputes shall be subject to the exclusive jurisdiction of the courts of Singapore.
                    </p>
                </section>
            </main>
        </div>
    );
}
