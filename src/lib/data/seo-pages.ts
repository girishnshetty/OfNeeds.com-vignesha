import pages from './seo-pages.json';
import { categoryLandings } from './collections';
import { giftBrandSeoForPath } from '../gift-card-brands';
import { productSelections } from './products';
import { articles } from './articles';
import keywordTargets from './seo-keyword-targets.json';
export type SeoProfile = {
    title: string; description: string; keywords: string[]; updated: string;
    pageType: string; service?: string; published?: string;
    index?: boolean;
    sitemap?: boolean;
    socialImage?: { src: string; width: number; height: number; alt: string };
    faqs?: { question: string; answer: string }[];
};
export const seoPages: Record<string, SeoProfile> = { ...pages, ...Object.fromEntries(categoryLandings.map(c=>['/'+c.slug, {
 title:c.title, description:c.description, keywords:[c.h1.toLowerCase(), c.h1.toLowerCase()+' Bangalore'], updated:'2026-12-12', pageType:'CollectionPage', service:c.h1,
 faqs:[{question:'How do I request '+c.h1.toLowerCase()+'?',answer:'Share the product style, quantity, budget, branding preferences and delivery date with OfNeeds. Our team confirms suitable models and a complete written quotation.'},{question:'Are the illustrated products available to order?',answer:'Images show product and presentation directions. Specifications, sourcing, minimum quantities and delivery are confirmed for your chosen model before an order is approved.'}]
 }])) };
// Public detail routes use the same registry as landing pages and the sitemap.
delete seoPages['/corporate-joining-kits'];
seoPages['/products']={title:'Corporate Gifts & Branded Products | OfNeeds',description:'Browse OfNeeds polo T-shirts, notebooks, bottles, caps, jackets, bags, awards and welcome kits. Shortlist products and request a bulk corporate quotation.',keywords:['corporate gifts catalogue','bulk branded products'],updated:'2026-12-14',pageType:'CollectionPage'};
for(const product of productSelections) seoPages[product.href]={
 title:product.name+' for Corporate Gifting | OfNeeds',
 description:product.description+' Request specifications, logo branding, packaging and a bulk quotation from OfNeeds in Bengaluru.',
 keywords:[product.name.toLowerCase()+' with logo',product.name.toLowerCase()+' bulk orders'],updated:'2026-12-14',pageType:product.kind==='package'?'ItemPage':'CollectionPage'
};
for(const article of articles.filter(article=>article.published)) seoPages['/insights/'+article.slug]={
 title:article.title+' | OfNeeds Insights',description:article.description,keywords:[],published:article.publishedAt,updated:article.updatedAt||article.publishedAt,pageType:'Article'
};
for (const [path, targets] of Object.entries(keywordTargets)) {
 const profile = seoPages[path];
 if (profile) {
  profile.keywords = [...new Map([...profile.keywords, ...targets].map(keyword => [keyword.toLowerCase(), keyword])).values()];
 }
}
export const seoFor = (path: string): SeoProfile | undefined => {
    const normalized = path.replace(/\/+$/, '') || '/';
    return seoPages[normalized] ?? giftBrandSeoForPath(normalized);
};
