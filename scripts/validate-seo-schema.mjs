import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const APP_DIR = path.resolve(process.cwd(), 'app');
const LISTINGS_FILE = path.resolve(process.cwd(), 'lib/verifiedListings.ts');

// Strict Schema.org types permitted in Franchise.sg JSON-LD blocks
const ALLOWED_SCHEMA_TYPES = new Set([
  'WebSite',
  'WebPage',
  'CollectionPage',
  'ProfilePage',
  'Organization',
  'ConsultingBusiness',
  'LocalBusiness',
  'Person',
  'Brand',
  'Product',
  'Service',
  'FinancialProduct',
  'Offer',
  'BreadcrumbList',
  'ItemList',
  'ListItem',
  'FAQPage',
  'Question',
  'Answer',
  'Article',
  'PostalAddress',
  'SearchAction',
  'EntryPoint',
]);

// Third-party directories, consultancy case studies, brokerage boards, press & circular domains
// that MUST NEVER stand alone as proof for availability_status === 'open_sg'
const BANNED_STANDALONE_PROOF_DOMAINS = [
  'astreem.com',
  'ifranchisesingapore.com',
  'topfranchiseasia.com',
  'businessforsale.sg',
  'sellbuybusiness.com',
  'franchise-association.org',
  'global-franchise.com',
  'smergers.com',
  'secretsauce.sg',
  'sbr.com.sg',
  'menusmixue.com',
  'franchise.sg',
  'franzbiz.com',
];

function isBannedProofHost(urlString, domains) {
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    return { validUrl: false, bannedHost: false };
  }
  if (parsed.protocol !== 'https:') {
    return { validUrl: false, bannedHost: false };
  }
  const host = parsed.hostname.toLowerCase();
  const bannedHost = domains.some((d) => host === d || host.endsWith(`.${d}`));
  return { validUrl: true, bannedHost };
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) files.push(full);
  }
  return files;
}

const errors = [];
const files = walk(APP_DIR);

for (const file of files) {
  const rel = path.relative(process.cwd(), file);
  const content = fs.readFileSync(file, 'utf8');

  // 1. Validate every "@type" in JSON-LD blocks
  const typeRegex = /["']@type["']\s*:\s*["']([^"']+)["']/g;
  let m;
  while ((m = typeRegex.exec(content)) !== null) {
    const schemaType = m[1];
    if (!ALLOWED_SCHEMA_TYPES.has(schemaType)) {
      const line = content.slice(0, m.index).split('\n').length;
      errors.push(`[Schema Whitelist] Invalid or non-standard "@type": "${schemaType}" in ${rel}:${line}`);
    }
  }

  // 2. Ban unverified AggregateRating blocks (source of GSC Review Snippet failures)
  if (/["']aggregateRating["']\s*:|["']@type["']\s*:\s*["']AggregateRating["']/.test(content)) {
    errors.push(`[Review Snippet Guard] Forbidden "AggregateRating" found in ${rel}. Remove hardcoded/unverified ratings.`);
  }

  // 3. Enforce canonical https://www.franchise.sg host (no bare https://franchise.sg)
  const bareHostRegex = /https?:\/\/franchise\.sg\b/g;
  while ((m = bareHostRegex.exec(content)) !== null) {
    const line = content.slice(0, m.index).split('\n').length;
    errors.push(`[Canonical Host] Bare non-www URL "${m[0]}" found in ${rel}:${line}. Use https://www.franchise.sg.`);
  }
}

// 4. Verify Insights index & slug map synchronization
const slugFile = path.join(APP_DIR, 'insights/[slug]/page.tsx');
const indexFile = path.join(APP_DIR, 'insights/page.tsx');
if (fs.existsSync(slugFile) && fs.existsSync(indexFile)) {
  const slugSrc = fs.readFileSync(slugFile, 'utf8');
  const indexSrc = fs.readFileSync(indexFile, 'utf8');
  const mapStart = slugSrc.indexOf('const insightsMap');
  const mapEnd = slugSrc.indexOf('export default async function', mapStart);
  const mapBlock = slugSrc.slice(mapStart, mapEnd);
  const slugMatches = [...mapBlock.matchAll(/^\s{4}'([a-z0-9-]+)':\s*\{/gm)].map((x) => x[1]);
  for (const slug of slugMatches) {
    if (!indexSrc.includes(`'${slug}'`)) {
      errors.push(`[Insights Sync] Article slug "${slug}" exists in app/insights/[slug]/page.tsx but is missing from app/insights/page.tsx.`);
    }
  }
}

// 5. Enforce Mandatory First-Party Proof Rule across ALL listings in lib/verifiedListings.ts
let totalListingsCount = 0;
let openSgCount = 0;
if (!fs.existsSync(LISTINGS_FILE)) {
  errors.push('[First-Party Proof Gate] Missing lib/verifiedListings.ts');
} else {
  const listingsSrc = fs.readFileSync(LISTINGS_FILE, 'utf8');
  const compiled = ts.transpileModule(listingsSrc, {
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} };
  new Function('exports', 'module', compiled)(mod.exports, mod);
  const listings = mod.exports.VERIFIED_LISTINGS || {};

  for (const [slug, item] of Object.entries(listings)) {
    totalListingsCount++;

    if (item.proof_url) {
      const checkCircular = isBannedProofHost(item.proof_url, ['franchise.sg']);
      if (!checkCircular.validUrl) {
        errors.push(`[First-Party Proof Gate] "${slug}" has invalid or non-HTTPS proof_url: "${item.proof_url}".`);
      } else if (checkCircular.bannedHost) {
        errors.push(`[First-Party Proof Gate] "${slug}" has circular franchise.sg proof_url: "${item.proof_url}".`);
      }
    }

    if (item.availability_status === 'open_sg') {
      openSgCount++;
      const pt = item.proof_type;
      if (pt === 'first_party_url' || pt === 'fla_official') {
        if (!item.proof_url || typeof item.proof_url !== 'string') {
          errors.push(`[First-Party Proof Gate] open_sg listing "${slug}" (${pt}) is missing proof_url.`);
        } else {
          const res = isBannedProofHost(item.proof_url, BANNED_STANDALONE_PROOF_DOMAINS);
          if (!res.validUrl) {
            errors.push(`[First-Party Proof Gate] open_sg listing "${slug}" has invalid/non-HTTPS proof_url "${item.proof_url}".`);
          } else if (res.bannedHost) {
            errors.push(`[First-Party Proof Gate] open_sg listing "${slug}" uses banned third-party/circular domain in proof_url: "${item.proof_url}".`);
          }
        }
      } else if (pt === 'founder_confirmed') {
        if (!item.founder_confirmation_note || !String(item.founder_confirmation_note).trim()) {
          errors.push(`[First-Party Proof Gate] open_sg listing "${slug}" (founder_confirmed) is missing founder_confirmation_note.`);
        }
      } else {
        errors.push(`[First-Party Proof Gate] open_sg listing "${slug}" must declare proof_type ('first_party_url' | 'fla_official' | 'founder_confirmed').`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error('❌ SEO, Schema & First-Party Proof Validation FAILED:\n');
  for (const err of errors) console.error(`  • ${err}`);
  process.exit(1);
}

console.log(`✅ SEO, Schema & First-Party Proof Validation PASSED (${files.length} app files, ${totalListingsCount} directory listings, ${openSgCount} open_sg listings verified, 0 errors).`);
