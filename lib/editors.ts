export interface Editor {
    slug: string;
    name: string;
    role: string;
    vertical: string;
    bio: string;
    initials: string;
    specialties: string[];
}

export const EDITORS: Record<string, Editor> = {
    'chen-yong-lin': {
        slug: 'chen-yong-lin',
        name: 'Chen Yong Lin',
        role: 'Editor-in-Chief & Lead Analyst',
        vertical: 'F&B Unit Economics & Site Selection',
        bio: 'Leads market intelligence and editorial research at Franchise.sg. Focuses on Singapore unit economics, commercial lease structuring, and FDD financial transparency.',
        initials: 'CYL',
        specialties: ['Singapore F&B Unit Economics', 'FDD Disclosures', 'Commercial Lease Negotiation']
    },
    'maggie-png': {
        slug: 'maggie-png',
        name: 'Maggie Png',
        role: 'Commercial Property Strategist',
        vertical: 'Retail Leasing & Commercial Tenancy Law',
        bio: 'Maggie Png is a Commercial Property Strategist based in Singapore, advising business owners, investors, and franchisees on office, industrial, retail, and shophouse leasing and acquisition decisions.',
        initials: 'MP',
        specialties: ['Singapore Retail Leasing', 'CoC Tenancy Compliance', 'GFA vs NLA Lease Audits', 'Commercial Site Acquisition']
    },
    'frederick-tan': {
        slug: 'frederick-tan',
        name: 'Frederick Tan',
        role: 'Strategic Insights Contributor · Singapore Certified Management Consultant (SCMC)',
        vertical: 'Franchise Expansion & IP Commercialization',
        bio: "Frederick Tan is the Founder & Principal Management Consultant of FT Synergist, a TÜV SÜD-certified Singapore Certified Management Consultant (SCMC), a Certified Sustainability (ESG) Practitioner, and an IP service provider listed on Singapore's GoBusiness IP Grow directory. Formerly Managing Director of Adam Khoo Learning Centre (scaling regionally across Singapore, Indonesia, and Vietnam prior to its 2018 exit) with early franchise expansion experience in China with I Can Read, he advises SMEs and international brands on franchising, IP commercialization, and ASEAN expansion.",
        initials: 'FT',
        specialties: ['Franchise System Design', 'Intellectual Property Commercialization', 'ASEAN Expansion & Master Licensing', 'ESG & Sustainability Strategy']
    }
};