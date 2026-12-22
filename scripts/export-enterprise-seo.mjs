import { readFile, writeFile } from 'node:fs/promises';
import { loadTypescript } from '../tests/helpers/load-typescript.mjs';

const { seoPages, seoFor } = await loadTypescript('src/lib/data/seo-pages.ts');
const { landingPages } = await loadTypescript('src/lib/data/catalog.ts');
const { articles } = await loadTypescript('src/lib/data/articles.ts');

if (process.argv[2] === '--suggest-insight-slug') {
 const title = process.argv.slice(3).join(' ');
 const slug = title.normalize('NFKD').replace(/\p{M}/gu, '').replace(/['’]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
 if (!slug) throw new Error('Provide an English title for the new buying guide.');
 if (articles.some(article => article.slug === slug) || seoFor('/insights/' + slug)) {
  throw new Error('An insight already uses /insights/' + slug + '. Review that page before creating another one.');
 }
 console.log('/insights/' + slug);
 process.exit(0);
}

const targets = JSON.parse(await readFile('src/lib/data/seo-keyword-targets.json', 'utf8'));
const origin = 'https://www.ofneeds.com';

function segment(path) {
 if (path === '/' || path === '/corporate-gifting-bangalore') return ['Local gifting', 'Local commercial', 'High'];
 if (path === '/catalogues') return ['Catalogue', 'Catalogue discovery', 'High'];
 if (path === '/brands') return ['Apparel brands', 'Commercial investigation', 'Medium'];
 if (path.startsWith('/insights/')) return ['Buying guide', 'Informational', 'Medium'];
 if (path.includes('under-') || path === '/premium-corporate-gifts') return ['Budget and premium', 'Commercial investigation', 'High'];
 if (path === '/hr-procurement-gifting') return ['Industry and procurement', 'Commercial investigation', 'High'];
 if (/welcome-kit|new-joinee/.test(path)) return ['Employee onboarding', 'Commercial', 'High'];
 if (/t-?shirts?|hoodie|jackets|apparel|uniforms|caps|printing/.test(path)) return ['Corporate apparel', 'Commercial', 'High'];
 if (/new-year|diwali|christmas|festive|hamper|event|employee-recognition|gifts-for-clients/.test(path)) return ['Occasion gifting', 'Commercial', 'Medium'];
 if (/eco-friendly/.test(path)) return ['Sustainable gifting', 'Commercial investigation', 'Medium'];
 return ['Corporate gifts and products', 'Commercial', 'Medium'];
}

const additional = {
 '/': ['Corporate gifting company in Bangalore, India'],
 '/insights/choose-corporate-gifting-company-bangalore': ['How to choose a corporate gifting company in Bangalore'],
 '/insights/corporate-gifting-budget-planning': ['Corporate gifting budget planning guide'],
 '/insights/plan-corporate-new-year-gifts-2027': ['How to plan corporate New Year gifts for 2027']
};
const contactPath = '/contact#detailed-quote';
const pageRows = [];
const keywordRows = [];
const keywordDestinations = new Map();
for (const [path, keywords] of Object.entries({ ...targets, ...additional }).sort(([a], [b]) => a.localeCompare(b))) {
 const profile = seoPages[path];
 if (!profile) throw new Error('Missing SEO profile for ' + path);
 const [category, intent, priority] = segment(path);
 const related = landingPages.find(page => '/' + page.slug === path)?.related ?? [];
 const matchingGuides = articles.filter(article => article.published && article.related.includes(path.slice(1)))
  .slice(0, 3).map(article => '/insights/' + article.slug);
 const links = [...new Set([...related.map(slug => '/' + slug), ...matchingGuides, '/catalogues', contactPath])].filter(link => link !== path);
 const status = path.startsWith('/insights/') ? 'Published editorial guide' : 'Mapped to published canonical page';
 pageRows.push([path, origin + path, keywords[0], keywords.slice(1).join(' | '), category, intent, priority,
  profile.title, profile.description, profile.pageType, profile.updated, links.join(' | '), status]);
 for (const keyword of keywords) {
  const normalized = keyword.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const existingPath = keywordDestinations.get(normalized);
  if (existingPath && existingPath !== path) {
   throw new Error('Keyword "' + keyword + '" maps to both ' + existingPath + ' and ' + path);
  }
  keywordDestinations.set(normalized, path);
  keywordRows.push([keyword, category, intent, origin + path, priority, status]);
 }
}
const encodeCell = value => '"' + String(value).replaceAll('"', '""') + '"';
const csv = (header, rows) => [header, ...rows].map(row => row.map(encodeCell).join(',')).join('\n') + '\n';
await Promise.all([
 writeFile('SEO_KEYWORD_MASTER.csv', csv(['Keyword', 'Category', 'Search intent', 'Target page', 'Priority', 'Implementation status'], keywordRows)),
 writeFile('SEO_PAGE_MAPPING.csv', csv(['Path', 'Canonical URL', 'Primary keyword', 'Supporting keywords', 'Category', 'Search intent', 'Priority', 'Meta title', 'Meta description', 'Page type', 'Last meaningful update', 'Related internal links', 'Implementation status'], pageRows))
]);
console.log(`Exported ${keywordRows.length} keyword targets and ${pageRows.length} canonical page mappings.`);
