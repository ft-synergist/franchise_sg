import React from 'react';
import Link from 'next/link';
import { Metadata } from 'next';

export const revalidate = 0; // Force immediate fresh rendering on insights index

export const metadata: Metadata = {
    title: 'Franchise Insights Singapore | Market Intelligence, Due Diligence & Unit Economics',
    description: 'Proprietary Franchise Insights Singapore. Data-driven unit economics, commercial mall lease audits, F&B market trends, and scam prevention for Singapore franchise investors.',
    alternates: {
        canonical: 'https://www.franchise.sg/insights',
    },
    openGraph: {
        title: 'Franchise Insights Singapore | Market Intelligence, Due Diligence & Unit Economics',
        description: 'Proprietary Franchise Insights Singapore. Data-driven unit economics, commercial mall lease audits, F&B market trends, and scam prevention.',
        url: 'https://www.franchise.sg/insights',
        siteName: 'Franchise.sg',
        locale: 'en_SG',
        type: 'website',
    }
};


const ARTICLES = [
    {
        slug: 'laundromat-franchise-singapore-viability-profitability-capex-audit-2027',
        title: 'Laundromat Franchise Singapore (2027 Audit): Real CAPEX (S$120K–S$200K+), Monthly Net Profit, Payback & 24/7 Unmanned Risks',
        description: 'Is a 24/7 self-service laundromat franchise in Singapore actually profitable? Editor-in-Chief Chen Yong Lin audits real CAPEX (S$120K–S$200K+), WonderWash vs. LaundryMart fee structures, S$2.5K–S$4.5K monthly net profits, 3–4 year payback horizons, takeover traps, and 5 documented late-night vandalism & theft incidents.',
        category: 'Semi-Passive Unit Economics & Due Diligence',
        categoryColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
        date: 'December 29, 2026',
        publishAt: '2026-12-29T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'how-to-franchise-your-business-in-singapore-2027-blueprint',
        title: 'How to Franchise Your Business in Singapore (2027 Blueprint): A Practitioner’s Playbook on Unit Economics, IP, EDGE Grants & AI',
        description: 'Certified Management Consultant Frederick Tan draws on his own journey franchising I Can Read and building and exiting Adam Khoo Learning Centre in 2018 to share a clear 2027 blueprint—covering unit economics, IPOS trademarks, Competition Act traps, Enterprise Singapore EDGE Grants, AI guardrails, and FLAsia 2027.',
        category: 'Franchisor Blueprint & Expansion Strategy',
        categoryColor: 'bg-amber-50 text-amber-800 border-amber-200',
        date: 'December 22, 2026',
        publishAt: '2026-12-22T08:00:00+08:00',
        authorName: 'Frederick Tan',
        authorRole: 'Strategic Insights Contributor · Singapore Certified Management Consultant (SCMC)',
        authorSlug: 'frederick-tan',
    },
    {
        slug: 'how-to-start-and-buy-a-franchise-in-singapore-2027-guide-costs-traps',
        title: 'How to Start & Buy a Franchise in Singapore (2027 Guide): Is 2027 the Right Time, Real Costs & 6 Hidden Traps',
        description: 'Is 2027 the right time to buy a franchise in Singapore? Editor-in-Chief Chen Yong Lin breaks down real startup capital (S$50K–S$1M+), the 6 insider legal & financial traps (no Franchise Act/FDD, sub-franchisee layers, gross-sales royalties), a 5-step ACRA/GoBusiness/SFA launch blueprint, and homegrown vs. international brand comparisons.',
        category: 'Buyer Due Diligence & Setup Guide',
        categoryColor: 'bg-sky-50 text-sky-700 border-sky-200',
        date: 'December 15, 2026',
        publishAt: '2026-12-15T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'franchise-fee-singapore-how-to-price-initial-fee-royalty-rate-guide',
        title: 'Franchise Fee Singapore (2026/2027 Guide): How to Price Your Initial Franchise Fee & Royalty Rate Without Breaking Unit Economics',
        description: 'How much should a Singapore franchise charge in upfront fees (S$10K–S$50K+) and ongoing royalties (4%–8%)? Editor-in-Chief Chen Yong Lin breaks down real Singapore benchmarks (Shihlin Taiwan Street Snacks, 7-Eleven Singapore), McDonald\'s global model, 5 royalty structures, SFRS(I) 15 accounting rules, and the 7 deadliest fee pricing pitfalls.',
        category: 'Financial Strategy & Unit Economics',
        categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        date: 'December 7, 2026',
        publishAt: '2026-12-07T09:30:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'singapore-asean-franchise-trends-2027-forensic-outlook-sectors-unit-economics',
        title: 'Singapore & ASEAN Franchise Trends 2027: Forensic Outlook on the 10 High-Conviction Sectors, Unit Economics & Capital Shifts',
        description: 'Heading into 2027, capital across Singapore and ASEAN is rotating from high-overhead dine-in retail into micro-format kiosks, functional beverages, Halal regional Asian food, super-aged senior care, STEM/AI enrichment, boutique longevity wellness, and AI-enabled multi-unit systems. Editor-in-Chief Chen Yong Lin filters global 2027 hype against real Singapore unit economics.',
        category: '2027 Market Outlook',
        categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        date: 'December 1, 2026',
        publishAt: '2026-12-01T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'negotiate-rent-free-fit-out-periods-commercial-lease-singapore',
        title: 'How to Negotiate Rent-Free Fit-Out Periods—and Why Most First-Time Franchisees Don’t Ask',
        description: 'Why paying six weeks of rent while your outlet is still under renovation drains opening cash flow. Commercial Property Strategist Maggie Png explains what rent-free really waives, why S$20K in upfront fit-out relief can beat a S$500/month rent cut, the exact landlord script, and the 5 dates to lock down before signing.',
        category: 'Commercial Leasing Strategy',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'November 25, 2026',
        publishAt: '2026-11-25T00:30:00+08:00',
        authorName: 'Maggie Png',
        authorRole: 'Commercial Property Strategist',
        authorSlug: 'maggie-png',
    },
    {
        slug: '500-outlet-blueprint-how-profitable-singapore-brands-scale-global-franchises-2026',
        title: 'The 500-Outlet Blueprint: How Profitable Singapore Brands Scale into Global Franchises (2026 Audit)',
        description: 'Why do most profitable Singapore concepts stall between 3 and 15 stores while Ya Kun, BreadTalk, Old Chang Kee, and Mr. Coconut scale regionally? Certified Management Consultant Frederick Tan audits the 3 structural pillars of 500-outlet franchises, 2026 ASEAN Master Franchise fee benchmarks, Enterprise Singapore EDG/MRA grant co-funding, and the 3 unit-economic traps that sink local franchisors.',
        category: 'Cross-Border & Master Licensing',
        categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        date: 'November 10, 2026',
        publishAt: '2026-11-10T08:00:00+08:00',
        authorName: 'Frederick Tan',
        authorRole: 'Strategic Insights Contributor · Singapore Certified Management Consultant (SCMC)',
        authorSlug: 'frederick-tan',
    },
    {
        slug: 'reinstatement-breakdown-mall-tenancy-audit-singapore',
        title: 'Reinstatement Breakdown & Mall Tenancy Audit: How to Protect Your Franchise From S$30K–S$65K Handover Bills & 200% Double-Rent Penalties',
        description: 'The most expensive clause in a commercial lease is not your rent—it is the bare-shell handover mandate costing S$30,000 to S$65,000+ upon exit. Commercial Property Strategist Maggie Png breaks down M&E demolition costs, the 200% daily liquidated damages trap, LARPA legal protections, and the 4-step Month 33 exit protocol.',
        category: 'Commercial Property Strategy',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'November 3, 2026',
        publishAt: '2026-11-03T08:00:00+08:00',
        authorName: 'Maggie Png',
        authorRole: 'Commercial Property Strategist',
        authorSlug: 'maggie-png',
    },
    {
        slug: 'singapore-fb-franchise-capital-payback-audit-2026',
        title: 'Singapore F&B Franchise Capital & Payback Audit 2026: Real All-In Opening Capex (S$150K–S$350K), Store EBITDA & Payback Horizons',
        description: 'Franchise decks promise "payback in 9 to 12 months." We audited 30+ store P&Ls, SGX filings, and real mall disclosures to expose the "Fee Illusion," benchmark 4 F&B segments (Old Chang Kee, Mr Coconut, Chicha San Chen, Mixue), and detail the 2 operational moats that keep units profitable.',
        category: 'F&B Financial Audit',
        categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        date: 'October 27, 2026',
        publishAt: '2026-10-27T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'hidden-costs-commercial-lease-franchise-unit-economics-singapore',
        title: 'The Hidden Costs in a Commercial Lease That Sink Franchise Unit Economics',
        description: 'Why $14.50 psf headline rent is misleading. Commercial Property Strategist Maggie Png exposes the three silent cost leaks in Singapore commercial leases: $25K–$60K reinstatement bills, floating mall service charges, and compounding rent escalations.',
        category: 'Commercial Leasing Strategy',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'October 20, 2026',
        publishAt: '2026-10-20T08:00:00+08:00',
        authorName: 'Maggie Png',
        authorRole: 'Commercial Property Strategist',
        authorSlug: 'maggie-png',
    },
    {
        slug: 'true-fitness-collapse-singapore-prepaid-gym-model-audit',
        title: 'The Collapse of True Fitness Singapore: Forensic Financial Audit & The Structural Failure of the Prepaid Gym Model',
        description: 'A forensic financial audit into the provisional liquidation of True Fitness & True Yoga Singapore. Deconstruct HKEX regulatory filings, the HK$633.8M liabilities, court-documented precedents, and the systemic vulnerabilities of unescrowed prepaid fitness contracts.',
        category: 'Corporate Governance & Financial Audit',
        categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
        date: 'October 15, 2026',
        publishAt: '2026-10-15T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'psychology-singaporean-plate-franchise-evolution-super-brands-1970-2026',
        title: 'The Psychology of the Singaporean Plate: Evolution & Hyper-Profitability of Franchise Super-Brands (1970–2026)',
        description: 'From 1968 A&W and 1987 MUIS Halal certification breakthroughs to BreadTalk\'s global scaling and 2026 viral powerhouses like Pawa Bakery: the definitive sociological and financial audit of Singapore\'s franchise super-brands.',
        category: 'Macro Strategy & Evolution',
        categoryColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        date: 'September 15, 2026',
        publishAt: '2026-09-15T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'mr-coconut-old-chang-kee-top-food-franchise-costs-singapore',
        title: 'Mr Coconut, Old Chang Kee & Top F&B Franchise Costs in Singapore (2026 Financial Audit)',
        description: 'Unfiltered 2026 financial audit of Singapore\'s leading F&B franchises. Compare real startup capital (S$150K–S$350K), store EBITDA margins, supply chain moats, Nutri-Grade laws, and SGX audited cash flows.',
        category: 'F&B Financial Audit',
        categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        date: 'September 1, 2026',
        publishAt: '2026-09-01T08:00:00+08:00',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor-in-Chief & Lead Analyst',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'lease-or-own-franchise-commercial-property-singapore',
        title: 'Lease or Own? What Franchisees in Singapore Must Calculate Before Deciding (2026 Commercial Guide)',
        description: 'Should your franchise lease or buy its commercial unit? Commercial Property Strategist Maggie Png compares IRAS stamp duties, MAS commercial LTV limits, CoC retail tenant protections, and the 3-year cash flow model.',
        category: 'Commercial Property Strategy',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'September 8, 2026',
        publishAt: '2026-09-08T08:00:00+08:00',
        authorName: 'Maggie Png',
        authorRole: 'Commercial Property Strategist',
        authorSlug: 'maggie-png',
    },
    {
        slug: 'bubble-tea-franchise-singapore-cost-profitability-analysis',
        title: 'The $3.7 Billion Bubble Tea Illusion: Franchise Hype vs. Reality in Singapore (2026 Breakdown)',
        description: 'From 1999 Each-A-Cup survival pivots to 2026 Mixue $1 ice cream disruption and Chagee automated brewing: an unfiltered unit economic teardown of bubble tea franchising in Singapore.',
        category: 'Franchise Unit Economics',
        categoryColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        date: 'August 26, 2026',
        authorName: 'Frederick Tan',
        authorRole: 'Strategic Insights Contributor · Singapore Certified Management Consultant (SCMC)',
        authorSlug: 'frederick-tan',
    },
    {
        slug: 'foot-traffic-lies-predicts-franchise-unit-survival-singapore',
        title: "Foot Traffic Lies. Here's What Actually Predicts a Franchise Unit's Survival",
        description: "Every leasing pitch in Singapore comes with footfall numbers, yet high-profile F&B units fail within years. Commercial Property Strategist Maggie Png exposes why raw foot traffic lies and reveals the true predictors of 5-year unit survival.",
        category: 'Commercial Leasing Strategy',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'August 13, 2026',
        authorName: 'Maggie Png',
        authorRole: 'Commercial Property Strategist',
        authorSlug: 'maggie-png',
    },
    {
        slug: 'vending-machine-illusion-singapore-franchise-lease',
        title: 'Singapore Condo & Retail Vending Machine Lawsuit: S$200K Lease Audit',
        description: "From CloudRetail's S$200K+ losses and Vendshare criminal charges to unverified condo & mall sites: Maggie Png's 5-point Singapore lease audit before you sign.",
        category: 'Commercial Leasing Audit',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'July 31, 2026',
        authorName: 'Maggie Png',
        authorRole: 'Commercial Property Strategist',
        authorSlug: 'maggie-png',
    },
    {
        slug: 'how-to-determine-the-best-food-franchise-to-invest-in-singapore',
        title: 'How to Determine the Best F&B Franchise to Invest in Singapore: The Evolution of Singapore F&B Franchise (1968–2026)',
        description: 'Why are F&B operations in Singapore uniquely resilient? Discover what makes a profitable food franchise opportunity. An unfiltered, data-backed analysis of historical fast-food evolution, rental asymmetries, and top homegrown SG brands.',
        category: 'Market Strategy',
        categoryColor: 'bg-teal-50 text-teal-700 border-teal-200',
        date: 'July 14, 2026',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor, Franchise.sg',
        authorSlug: 'chen-yong-lin',
    },
    {
        slug: 'vending-machine-franchise-analysis-singapore',
        title: 'Vending Machine Franchise Scam Alert: The Reality Behind "Hands-Off Passive Income" in Singapore',
        description: 'The promise of 30% passive ROI has collapsed under real criminal court charges in Singapore. Read our hard hitting article on real equipment setup fees, empty location tricks, and how to verify actual unit economics before you lose your capital.',
        category: 'Franchise Scam Alert',
        categoryColor: 'bg-rose-50 text-rose-700 border-rose-200',
        date: 'July 12, 2026',
        authorName: 'Chen Yong Lin',
        authorRole: 'Editor, Franchise.sg',
        authorSlug: 'chen-yong-lin',
    }
];

export default function InsightsPage() {
    const visibleArticles = ARTICLES.filter((article) => {
        if (!('publishAt' in article) || !article.publishAt) return true;
        return new Date(article.publishAt).getTime() <= Date.now();
    });

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": "https://www.franchise.sg/insights#webpage",
        "url": "https://www.franchise.sg/insights",
        "name": "Franchise Insights Singapore | Market Intelligence & Unit Economics",
        "description": "Data-driven analysis, unit economics, and regulatory compliance reports for Singapore franchise investors.",
        "isPartOf": {
            "@id": "https://www.franchise.sg/#website"
        },
        "about": {
            "@type": "ItemList",
            "itemListElement": visibleArticles.map((article, idx) => ({
                "@type": "ListItem",
                "position": idx + 1,
                "url": `https://www.franchise.sg/insights/${article.slug}`,
                "name": article.title
            }))
        }
    };

    return (
        <main className="w-full bg-slate-50 min-h-screen pb-20 font-sans antialiased text-slate-900">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Header Banner */}
            <section className="bg-slate-950 text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
                <div className="max-w-6xl mx-auto space-y-4">
                    <Link
                        href="/"
                        className="text-xs font-black uppercase tracking-wider text-teal-400 hover:text-teal-300 transition-colors inline-block"
                    >
                        ← Return to Franchise Singapore Directory
                    </Link>
                    <h1 className="text-3xl sm:text-4xl font-black text-white">
                        Franchise Insights Singapore | Market Intelligence &amp; Due Diligence
                    </h1>
                    <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
                        Data-backed analysis, commercial tenancy audits, and unit economic teardowns for Singapore franchise investors and brand operators.
                    </p>
                </div>
            </section>

            {/* Articles Grid Section */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-8">
                <h2 className="text-2xl font-black text-slate-950">
                    Latest Franchise Trends &amp; Market Reports
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {visibleArticles.map((article) => (
                        <div
                            key={article.slug}
                            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:border-slate-300 transition-all"
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full border ${article.categoryColor}`}>
                                        {article.category}
                                    </span>
                                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                        {article.date}
                                    </span>
                                </div>

                                <h3 className="text-lg font-black text-slate-950 leading-snug">
                                    <Link href={`/insights/${article.slug}`} className="hover:text-teal-700 transition-colors">
                                        {article.title}
                                    </Link>
                                </h3>

                                <p className="text-slate-600 text-xs leading-relaxed line-clamp-4">
                                    {article.description}
                                </p>
                            </div>

                            <div className="pt-6 mt-6 border-t border-slate-100 space-y-4">
                                <div className="bg-slate-50 rounded-xl p-3">
                                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 block mb-0.5">
                                        Contributor
                                    </span>
                                    <Link
                                        href={`/author/${article.authorSlug}`}
                                        className="text-xs font-bold text-slate-900 hover:text-teal-700 transition-colors"
                                    >
                                        {article.authorName} <span className="text-slate-500 font-normal">· {article.authorRole}</span>
                                    </Link>
                                </div>

                                <Link
                                    href={`/insights/${article.slug}`}
                                    className="w-full text-center block bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-black py-2.5 rounded-xl transition-colors"
                                >
                                    Read Full Article →
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Ecosystem Advisory & International Expansion Cards */}
                <div className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-200">
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
                        <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 px-3 py-1 rounded-full text-teal-800 text-xs font-bold uppercase tracking-wider">
                            Singapore Advisory
                        </div>
                        <h3 className="text-xl font-bold text-slate-950">
                            Franchise Feasibility &amp; IP Strategy
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            Looking to transform your existing Singapore business into a certified franchise system? Consult with recognized Singapore IP &amp; franchise specialists.
                        </p>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2">
                            <a
                                href="https://www.ftsynergist.com/franchise-consultant"
                                target="_blank"
                                rel="noopener"
                                className="inline-flex items-center gap-2 text-teal-600 hover:text-teal-700 font-bold text-sm transition-colors"
                            >
                                Explore FT Synergist Advisory →
                            </a>
                            <a
                                href="https://form.gov.sg/6969e61868c5d3bca23af091"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-slate-900 hover:text-teal-700 font-bold text-sm underline decoration-teal-500/60 underline-offset-4 transition-colors"
                            >
                                Book Complimentary IP Consult (FormSG) →
                            </a>
                        </div>
                    </div>

                    <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4">
                        <div className="inline-flex items-center gap-2 bg-sky-50 border border-sky-200 px-3 py-1 rounded-full text-sky-800 text-xs font-bold uppercase tracking-wider">
                            Global Scaling
                        </div>
                        <h3 className="text-xl font-bold text-slate-950">
                            Cross-Border Master Licensing
                        </h3>
                        <p className="text-slate-600 text-sm leading-relaxed">
                            Scale your franchise brand across Southeast Asia, Australia, and international markets through regional master franchise networks.
                        </p>
                        <a
                            href="https://www.growingbeyondborders.com/"
                            target="_blank"
                            rel="noopener"
                            className="inline-flex items-center gap-2 text-sky-600 hover:text-sky-700 font-bold text-sm transition-colors pt-2"
                        >
                            Explore Growing Beyond Borders →
                        </a>
                    </div>
                </div>
            </section>

        </main>
    );
}