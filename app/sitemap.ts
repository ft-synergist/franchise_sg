import { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';
import { VERIFIED_LISTINGS, REDIRECTED_FRANCHISE_SLUGS } from '@/lib/verifiedListings';

export const revalidate = 86400; // Securely cache the structural map on Edge nodes for 24 hours

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://www.franchise.sg';

    // 1. Core Active System Footprint Routes
    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/insights`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/for-sale`,
            lastModified: new Date(),
            changeFrequency: 'daily',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/editors`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.6,
        },
        {
            url: `${baseUrl}/apply`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.5,
        },
        {
            url: `${baseUrl}/author/chen-yong-lin`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/author/maggie-png`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/author/frederick-tan`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/privacy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${baseUrl}/terms`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
    ];

    // Core Categories
    const categorySlugs = [
        'food-beverage',
        'education-enrichment',
        'retail-services',
        'health-wellness',
        'services',
    ];

    const categoryRoutes: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
        url: `${baseUrl}/categories/${slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.7,
    }));

    try {
        // 2. Fetch Active Franchise Brand Listings dynamically from Supabase + Verified Listings
        const { data: franchises } = await supabase
            .from('crm_franchises')
            .select('slug, updated_at');

        const allFranchiseSlugs = new Set(
            [
                ...(franchises || []).map((item) => item.slug),
                ...Object.keys(VERIFIED_LISTINGS)
            ].filter((slug) => !REDIRECTED_FRANCHISE_SLUGS.has(slug))
        );

        const dbUpdatedMap = new Map((franchises || []).map((item) => [item.slug, item.updated_at]));

        const franchiseRoutes: MetadataRoute.Sitemap = Array.from(allFranchiseSlugs).map((slug) => {
            const updatedAt = dbUpdatedMap.get(slug);
            return {
                url: `${baseUrl}/franchise/${slug}`,
                lastModified: updatedAt ? new Date(updatedAt) : new Date(),
                changeFrequency: 'daily',
                priority: 0.9,
            };
        });

        // 3. Editorial articles tracking (under /insights/)
        const staticEditorialSlugs = [
            ...(new Date('2026-12-29T08:00:00+08:00').getTime() <= Date.now()
                ? ['laundromat-franchise-singapore-viability-profitability-capex-audit-2027']
                : []),
            ...(new Date('2026-12-22T08:00:00+08:00').getTime() <= Date.now()
                ? ['how-to-franchise-your-business-in-singapore-2027-blueprint']
                : []),
            ...(new Date('2026-12-15T08:00:00+08:00').getTime() <= Date.now()
                ? ['how-to-start-and-buy-a-franchise-in-singapore-2027-guide-costs-traps']
                : []),
            'franchise-fee-singapore-how-to-price-initial-fee-royalty-rate-guide',
            ...(new Date('2026-12-01T08:00:00+08:00').getTime() <= Date.now()
                ? ['singapore-asean-franchise-trends-2027-forensic-outlook-sectors-unit-economics']
                : []),
            'negotiate-rent-free-fit-out-periods-commercial-lease-singapore',
            ...(new Date('2026-11-10T08:00:00+08:00').getTime() <= Date.now()
                ? ['500-outlet-blueprint-how-profitable-singapore-brands-scale-global-franchises-2026']
                : []),
            'reinstatement-breakdown-mall-tenancy-audit-singapore',
            'singapore-fb-franchise-capital-payback-audit-2026',
            'true-fitness-collapse-singapore-prepaid-gym-model-audit',
            'hidden-costs-commercial-lease-franchise-unit-economics-singapore',
            'psychology-singaporean-plate-franchise-evolution-super-brands-1970-2026',
            'mr-coconut-old-chang-kee-top-food-franchise-costs-singapore',
            'lease-or-own-franchise-commercial-property-singapore',
            'bubble-tea-franchise-singapore-cost-profitability-analysis',
            'foot-traffic-lies-predicts-franchise-unit-survival-singapore',
            'how-to-determine-the-best-food-franchise-to-invest-in-singapore',
            'vending-machine-franchise-analysis-singapore',
            'vending-machine-illusion-singapore-franchise-lease'
        ];

        const editorialRoutes: MetadataRoute.Sitemap = staticEditorialSlugs.map((slug) => ({
            url: `${baseUrl}/insights/${slug}`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.8,
        }));

        return [...staticRoutes, ...categoryRoutes, ...franchiseRoutes, ...editorialRoutes];
    } catch (error) {
        console.error('Dynamic sitemap sync engine failure:', error);
        return staticRoutes;
    }
}