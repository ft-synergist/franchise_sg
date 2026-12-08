import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { EDITORS } from '@/lib/editors';
import { Metadata } from 'next';

type Props = {
    params: Promise<{ slug: string }> | { slug: string };
};

// Registered articles mapped by author slug
const AUTHOR_ARTICLES: Record<string, Array<{ slug: string; title: string; description: string; date: string; category: string; publishAt?: string }>> = {
    'maggie-png': [
        {
            slug: 'negotiate-rent-free-fit-out-periods-commercial-lease-singapore',
            title: 'How to Negotiate Rent-Free Fit-Out Periods—and Why Most First-Time Franchisees Don’t Ask',
            description: 'Commercial Property Strategist Maggie Png breaks down how to negotiate rent-free fit-out periods in Singapore commercial leases, what charges still apply during renovation, how S$20K upfront cash preservation compares to a monthly rent cut, and the 5 critical handover dates to confirm before signing.',
            date: 'November 25, 2026',
            publishAt: '2026-11-25T00:30:00+08:00',
            category: 'Commercial Leasing Strategy',
        },
        {
            slug: 'reinstatement-breakdown-mall-tenancy-audit-singapore',
            title: 'Reinstatement Breakdown & Mall Tenancy Audit: How to Protect Your Franchise From S$30K–S$65K Handover Bills & 200% Double-Rent Penalties',
            description: 'The most expensive clause in a commercial lease is not your rent—it is the bare-shell handover mandate costing S$30,000 to S$65,000+ upon exit. Commercial Property Strategist Maggie Png breaks down M&E demolition costs, the 200% daily liquidated damages trap, LARPA legal protections, and the 4-step Month 33 exit protocol.',
            date: 'November 3, 2026',
            publishAt: '2026-11-03T08:00:00+08:00',
            category: 'Commercial Property Strategy',
        },
        {
            slug: 'hidden-costs-commercial-lease-franchise-unit-economics-singapore',
            title: 'The Hidden Costs in a Commercial Lease That Sink Franchise Unit Economics',
            description: 'Commercial Property Strategist Maggie Png exposes the three silent cost leaks in Singapore commercial leases: $25K–$60K reinstatement bills, floating mall service charges, and compounding rent escalation formulas.',
            date: 'October 20, 2026',
            publishAt: '2026-10-20T08:00:00+08:00',
            category: 'Commercial Leasing Strategy',
        },
        {
            slug: 'lease-or-own-franchise-commercial-property-singapore',
            title: 'Lease or Own? What Franchisees in Singapore Must Calculate Before Deciding (2026 Commercial Guide)',
            description: 'Commercial Property Strategist Maggie Png breaks down the true financial and operational comparison between leasing vs buying franchise premises in Singapore, covering BSD, MAS LTV rules, CoC protections, and capital allocation.',
            date: 'September 8, 2026',
            publishAt: '2026-09-08T08:00:00+08:00',
            category: 'Commercial Real Estate Strategy',
        },
        {
            slug: 'foot-traffic-lies-predicts-franchise-unit-survival-singapore',
            title: "Foot Traffic Lies. Here's What Actually Predicts a Franchise Unit's Survival",
            description: "Every leasing pitch in Singapore comes with footfall numbers, yet high-profile F&B units fail within years. Commercial Property Strategist Maggie Png exposes why raw foot traffic lies and reveals the true predictors of 5-year unit survival.",
            date: 'August 13, 2026',
            category: 'Commercial Leasing Strategy',
        },
        {
            slug: 'vending-machine-illusion-singapore-franchise-lease',
            title: 'Singapore Condo & Retail Vending Machine Lawsuit: S$200K Lease Audit',
            description: "From CloudRetail's S$200K+ losses and Vendshare criminal charges to unverified condo & mall sites: Maggie Png's 5-point Singapore lease audit before you sign.",
            date: 'July 31, 2026',
            category: 'Commercial Leasing Audit',
        }
    ],
    'chen-yong-lin': [
        {
            slug: 'laundromat-franchise-singapore-viability-profitability-capex-audit-2027',
            title: 'Laundromat Franchise Singapore (2027 Audit): Real CAPEX (S$120K–S$200K+), Monthly Net Profit, Payback & 24/7 Unmanned Risks',
            description: 'Forensic 2027 viability and profitability audit of laundromat franchises in Singapore by Chen Yong Lin. Benchmarks WonderWash and LaundryMart fees, S$120K–S$200K+ CAPEX, S$2,500–S$4,500/mo net profits, 24–48 month payback, resale takeovers, and documented 24/7 unmanned security risks.',
            date: 'December 29, 2026',
            publishAt: '2026-12-29T08:00:00+08:00',
            category: 'Semi-Passive Unit Economics & Due Diligence',
        },
        {
            slug: 'how-to-start-and-buy-a-franchise-in-singapore-2027-guide-costs-traps',
            title: 'How to Start & Buy a Franchise in Singapore (2027 Guide): Is 2027 the Right Time, Real Costs & 6 Hidden Traps',
            description: 'Complete 2027 buyer guide by Chen Yong Lin on how to start and buy a franchise in Singapore: real startup capital tiers (S$50K–S$1M+), FLAsia 2027, 6 hidden legal and financial traps, ACRA/GoBusiness/SFA/MOE setup steps, and homegrown vs. international brand comparisons.',
            date: 'December 15, 2026',
            publishAt: '2026-12-15T08:00:00+08:00',
            category: 'Buyer Due Diligence & Setup Guide',
        },
        {
            slug: 'franchise-fee-singapore-how-to-price-initial-fee-royalty-rate-guide',
            title: 'Franchise Fee Singapore (2026/2027 Guide): How to Price Your Initial Franchise Fee & Royalty Rate Without Breaking Unit Economics',
            description: 'Forensic guide by Chen Yong Lin on pricing initial franchise fees (S$10K–S$50K+) and ongoing royalties (4%–8%) in Singapore, including Shihlin Taiwan Street Snacks, 7-Eleven Singapore, and McDonald\'s benchmarks, 5 royalty models, and the 7 deadliest pricing pitfalls.',
            date: 'December 7, 2026',
            publishAt: '2026-12-07T09:30:00+08:00',
            category: 'Financial Strategy & Unit Economics',
        },
        {
            slug: 'singapore-asean-franchise-trends-2027-forensic-outlook-sectors-unit-economics',
            title: 'Singapore & ASEAN Franchise Trends 2027: Forensic Outlook on the 10 High-Conviction Sectors, Unit Economics & Capital Shifts',
            description: 'Forensic 2027 franchise outlook for Singapore, ASEAN, and APAC by Chen Yong Lin. Evaluates the 10 high-conviction sectors—micro-kiosks, functional beverages, Halal Asian food, senior care, STEM/AI enrichment, boutique wellness, pet care, urban home organizing, IP licensing, and AI-enabled operations.',
            date: 'December 1, 2026',
            publishAt: '2026-12-01T08:00:00+08:00',
            category: '2027 Market Outlook',
        },
        {
            slug: 'singapore-fb-franchise-capital-payback-audit-2026',
            title: 'Singapore F&B Franchise Capital & Payback Audit 2026: Real All-In Opening Capex (S$150K–S$350K), Store EBITDA & Payback Horizons',
            description: 'Franchise decks promise "payback in 9 to 12 months." We audited 30+ store P&Ls, SGX filings, and real mall disclosures to expose the "Fee Illusion," benchmark 4 F&B segments, and detail the 2 operational moats that keep units profitable.',
            date: 'October 27, 2026',
            publishAt: '2026-10-27T08:00:00+08:00',
            category: 'F&B Financial Audit',
        },
        {
            slug: 'true-fitness-collapse-singapore-prepaid-gym-model-audit',
            title: 'The Collapse of True Fitness Singapore: Forensic Financial Audit & The Structural Failure of the Prepaid Gym Model',
            description: 'A forensic financial audit into the provisional liquidation of True Fitness & True Yoga Singapore. Deconstruct HKEX regulatory filings, the HK$633.8M liabilities, court-documented precedents, and the systemic vulnerabilities of unescrowed prepaid fitness contracts.',
            date: 'October 15, 2026',
            publishAt: '2026-10-15T08:00:00+08:00',
            category: 'Corporate Governance & Financial Audit',
        },
        {
            slug: 'psychology-singaporean-plate-franchise-evolution-super-brands-1970-2026',
            title: 'The Psychology of the Singaporean Plate: Evolution & Hyper-Profitability of Franchise Super-Brands (1970–2026)',
            description: 'From 1968 A&W and 1987 MUIS Halal certification breakthroughs to BreadTalk\'s global scaling and 2026 viral powerhouses like Pawa Bakery: the definitive sociological and financial audit of Singapore\'s franchise super-brands.',
            date: 'September 15, 2026',
            publishAt: '2026-09-15T08:00:00+08:00',
            category: 'Macro Strategy & Evolution',
        },
        {
            slug: 'mr-coconut-old-chang-kee-top-food-franchise-costs-singapore',
            title: 'Mr Coconut, Old Chang Kee & Top F&B Franchise Costs in Singapore (2026 Financial Audit)',
            description: 'Unfiltered 2026 financial audit of Singapore\'s leading F&B franchises. Compare real startup capital (S$150K–S$350K), store EBITDA margins, supply chain moats, Nutri-Grade laws, and SGX audited cash flows.',
            date: 'September 1, 2026',
            publishAt: '2026-09-01T08:00:00+08:00',
            category: 'F&B Financial Audit',
        },
        {
            slug: 'how-to-determine-the-best-food-franchise-to-invest-in-singapore',
            title: 'How to Determine the Best F&B Franchise to Invest in Singapore: The Evolution of Singapore F&B Franchise (1968–2026)',
            description: 'Discover what makes a resilient food franchise opportunity in Singapore. An unfiltered analysis of historical fast-food evolution, rental traps, and navigating the manpower squeeze.',
            date: 'July 14, 2026',
            category: 'Market Strategy',
        },
        {
            slug: 'vending-machine-franchise-analysis-singapore',
            title: 'Vending Machine Franchise Scam Alert: The Reality Behind "Hands-Off Passive Income" in Singapore',
            description: 'The promise of 30%+ passive ROI has collapsed under real criminal court charges in Singapore. Read our hard hitting article on real equipment setup fees, empty location tricks, and how to verify actual unit economics.',
            date: 'July 12, 2026',
            category: 'Franchise Scam Alert',
        }
    ],
    'frederick-tan': [
        {
            slug: 'how-to-franchise-your-business-in-singapore-2027-blueprint',
            title: 'How to Franchise Your Business in Singapore (2027 Blueprint): A Practitioner’s Playbook on Unit Economics, IP, EDGE Grants & AI',
            description: 'Certified Management Consultant Frederick Tan shares a practical 2027 step-by-step blueprint to franchise your business in Singapore—drawing on his journey franchising I Can Read and building and exiting Adam Khoo Learning Centre in 2018, covering unit economics, IPOS trademarks, Competition Act traps, Enterprise Singapore EDGE Grants, AI guardrails, and FLAsia 2027.',
            date: 'December 22, 2026',
            publishAt: '2026-12-22T08:00:00+08:00',
            category: 'Franchisor Blueprint & Expansion Strategy',
        },
        {
            slug: '500-outlet-blueprint-how-profitable-singapore-brands-scale-global-franchises-2026',
            title: 'The 500-Outlet Blueprint: How Profitable Singapore Brands Scale into Global Franchises (2026 Audit)',
            description: 'Why do most profitable Singapore concepts stall between 3 and 15 stores while Ya Kun, BreadTalk, Old Chang Kee, and Mr. Coconut scale regionally? Certified Management Consultant Frederick Tan audits the 3 structural pillars of 500-outlet franchises, 2026 ASEAN Master Franchise fee benchmarks, Enterprise Singapore EDG/MRA grant co-funding, and the 3 unit-economic traps that sink local franchisors.',
            date: 'November 10, 2026',
            publishAt: '2026-11-10T08:00:00+08:00',
            category: 'Cross-Border & Master Licensing',
        },
        {
            slug: 'bubble-tea-franchise-singapore-cost-profitability-analysis',
            title: 'The $3.7 Billion Bubble Tea Illusion: Franchise Hype vs. Reality in Singapore (2026 Breakdown)',
            description: 'From 1999 Each-A-Cup survival pivots to 2026 Mixue $1 ice cream disruption and Chagee automated brewing: an unfiltered unit economic teardown of bubble tea franchising in Singapore.',
            date: 'August 26, 2026',
            category: 'Franchise Unit Economics',
        }
    ]
};

export async function generateStaticParams() {
    return Object.keys(EDITORS).map((slug) => ({
        slug,
    }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const resolvedParams = await params;
    const editor = EDITORS[resolvedParams.slug];
    if (!editor) return {};

    return {
        title: `${editor.name} - ${editor.role} | Franchise.sg`,
        description: editor.bio,
    };
}

export default async function AuthorProfilePage({ params }: Props) {
    const resolvedParams = await params;
    const editor = EDITORS[resolvedParams.slug];

    if (!editor) {
        notFound();
    }

    const articles = (AUTHOR_ARTICLES[resolvedParams.slug] || []).filter((article) => {
        if (!article.publishAt) return true;
        return new Date(article.publishAt).getTime() <= Date.now();
    });

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        'mainEntity': {
            '@type': 'Person',
            'name': editor.name,
            'jobTitle': editor.role,
            'worksFor': {
                '@type': 'Organization',
                'name': 'Franchise.sg',
                'url': 'https://www.franchise.sg'
            },
            'url': `https://www.franchise.sg/author/${editor.slug}`,
            'description': editor.bio,
            'knowsAbout': editor.specialties,
            ...(editor.slug === 'frederick-tan' ? {
                'hasCredential': [
                    'TÜV SÜD-certified Singapore Certified Management Consultant (SCMC)',
                    'Certified Sustainability (ESG) Practitioner'
                ],
                'sameAs': [
                    'https://www.ftsynergist.com/about',
                    'https://www.ftsynergist.com/franchise-consultant',
                    'https://ipgrow.gobusiness.gov.sg/service-provider-directory/ft-synergist-pte-ltd',
                    'https://sg.linkedin.com/in/tanfrederick'
                ]
            } : {})
        }
    };

    return (
        <main className="w-full bg-slate-50 min-h-screen text-slate-900 pb-20 font-sans antialiased">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Header Banner */}
            <section className="bg-slate-950 text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
                <div className="max-w-4xl mx-auto space-y-6">
                    <Link
                        href="/editors"
                        className="text-xs font-black uppercase tracking-wider text-teal-400 hover:text-teal-300 transition-colors inline-block"
                    >
                        ← Back to Editorial Board
                    </Link>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                        <div className="w-20 h-20 rounded-2xl bg-teal-700 flex items-center justify-center text-white font-black text-2xl shadow-lg border-2 border-teal-400 shrink-0">
                            {editor.initials}
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-white">{editor.name}</h1>
                            <p className="text-teal-400 text-sm font-bold mt-1">{editor.role} · Franchise.sg</p>
                            <p className="text-slate-400 text-xs mt-0.5">Vertical Focus: {editor.vertical}</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Profile Details & Articles */}
            <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-6">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-xs font-black uppercase tracking-wider text-slate-600">
                            {editor.slug === 'frederick-tan' ? 'About the Contributor' : 'About the Analyst'}
                        </h2>
                        {editor.slug === 'frederick-tan' && (
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                <a
                                    href="https://www.ftsynergist.com/franchise-consultant"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-black text-teal-700 hover:text-teal-800 underline uppercase tracking-wider"
                                >
                                    FT Synergist Advisory →
                                </a>
                                <a
                                    href="https://form.gov.sg/6969e61868c5d3bca23af091"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-black text-amber-700 hover:text-amber-800 underline uppercase tracking-wider"
                                >
                                    Complimentary IP Consult (FormSG) →
                                </a>
                            </div>
                        )}
                    </div>
                    <p className="text-slate-700 text-sm sm:text-base leading-relaxed">{editor.bio}</p>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">Primary Research Specialties</h3>
                    <div className="flex flex-wrap gap-2">
                        {editor.specialties.map((topic) => (
                            <span key={topic} className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold px-3 py-1.5 rounded-lg">
                                {topic}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Published Articles Section */}
                <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-600">
                            Published Insights & Research ({articles.length})
                        </h3>
                    </div>

                    {articles.length === 0 ? (
                        <p className="text-slate-500 text-xs italic">No published insights yet for this analyst.</p>
                    ) : (
                        <div className="space-y-4">
                            {articles.map((art) => (
                                <div
                                    key={art.slug}
                                    className="bg-slate-50 border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-all flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
                                >
                                    <div className="space-y-1.5 max-w-2xl">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] font-black uppercase tracking-wider bg-teal-100 text-teal-800 px-2 py-0.5 rounded">
                                                {art.category}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-bold uppercase">{art.date}</span>
                                        </div>
                                        <h4 className="text-base font-black text-slate-950 leading-snug">
                                            <Link href={`/insights/${art.slug}`} className="hover:text-teal-700 transition-colors">
                                                {art.title}
                                            </Link>
                                        </h4>
                                        <p className="text-slate-600 text-xs line-clamp-2">{art.description}</p>
                                    </div>

                                    <Link
                                        href={`/insights/${art.slug}`}
                                        className="shrink-0 text-xs font-black text-teal-700 hover:text-teal-800 underline underline-offset-2"
                                    >
                                        Read Article →
                                    </Link>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </main>
    );
}