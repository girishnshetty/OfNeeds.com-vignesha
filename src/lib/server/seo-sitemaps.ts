import { canonical } from '$lib/seo';
import { landingPages } from '$lib/data/catalog';
import { contentPages } from '$lib/data/pages';
import { brands } from '$lib/data/editorial';
import { articles } from '$lib/data/articles';
import { productSelections } from '$lib/data/products';
import { giftBrands } from '$lib/gift-card-brands';
import { cataloguePath } from '$lib/catalogue-library';
import { seoFor } from '$lib/data/seo-pages';
import { permanentSeoRedirects, seoRedirects } from '$lib/data/seo-redirects';
import { readCatalogueLibrary } from './catalogue-library';

export const sitemapGroups = ['pages', 'categories', 'products', 'brands', 'blog', 'catalogues'] as const;
export type SitemapGroup = (typeof sitemapGroups)[number];
const namespace = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const declaration = '<?xml version="1.0" encoding="UTF-8"?>';
const xmlEscapes: Record<string, string> = { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' };
const escapeXml = (text: string) => text.replace(/[<>&'"]/g, character => xmlEscapes[character]);
function publicCanonical(path: string) {
 const profile = seoFor(path);
 return !Object.hasOwn(permanentSeoRedirects, path.slice(1)) &&
  !Object.hasOwn(seoRedirects, path.slice(1)) && profile?.index !== false && profile?.sitemap !== false;
}

export function sitemapIndex() {
 const children = sitemapGroups.map(group => `<sitemap><loc>${escapeXml(canonical('/sitemap-' + group + '.xml'))}</loc></sitemap>`);
 return sitemapResponse(`${declaration}<sitemapindex xmlns="${namespace}">${children.join('')}</sitemapindex>`);
}

export async function sitemapFor(group: SitemapGroup) {
 let paths: string[];
 const dates = new Map<string, string>();
 switch (group) {
  case 'pages':
   paths = ['/', '/contact', '/products', '/gift-cards', ...Object.keys(contentPages).map(slug => '/' + slug)]
    .filter(path => !['/brands', '/insights', '/catalogues', '/workspace'].includes(path));
   break;
  case 'categories':
   paths = landingPages.map(page => '/' + page.slug);
   break;
  case 'products':
   paths = productSelections.map(product => product.href);
   break;
  case 'brands':
   paths = ['/brands', ...giftBrands.map(brand => brand.href), ...brands
    .filter(brand => brand.verified && brand.products.length).map(brand => '/brands/' + brand.slug)];
   break;
  case 'blog':
   paths = ['/insights', ...articles.filter(article => article.published).map(article => '/insights/' + article.slug)];
   break;
  case 'catalogues': {
   const library = await readCatalogueLibrary();
   if (library.syncUnavailable) return new Response('Catalogue sitemap is temporarily unavailable', { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '120' } });
   paths = ['/catalogues'];
   for (const catalogue of library.items) {
    if (!catalogue.indexable || (!catalogue.preview && !catalogue.download)) continue;
    const path = cataloguePath(catalogue.id);
    paths.push(path);
    if (catalogue.modified) dates.set(path, catalogue.modified);
   }
   break;
  }
 }
 const entries = [...new Set(paths)].filter(publicCanonical).map(path => {
  const lastModified = dates.get(path) ?? seoFor(path)?.updated;
  return `<url><loc>${escapeXml(canonical(path))}</loc>${lastModified ? `<lastmod>${escapeXml(lastModified)}</lastmod>` : ''}</url>`;
 });
 return sitemapResponse(`${declaration}<urlset xmlns="${namespace}">${entries.join('')}</urlset>`, group === 'catalogues' ? 'no-store' : 'public, max-age=3600');
}

function sitemapResponse(content: string, cacheControl = 'public, max-age=3600') {
 return new Response(content, { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': cacheControl } });
}
