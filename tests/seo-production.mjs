// In-process SSR requests against the real production hostname. No network or deployment.
import assert from 'node:assert/strict';
import {Server} from '../.svelte-kit/output/server/index.js';
import {manifest} from '../.svelte-kit/output/server/manifest.js';
const server=new Server(manifest);
await server.init({env:{SEO_ENVIRONMENT:'production'}});
const request=url=>server.respond(new Request(url),{getClientAddress:()=> '127.0.0.1'});
for(const path of ['/','/corporate-gifting-bangalore','/employee-welcome-kits-bangalore','/products/t-shirts','/insights/screen-printing-vs-embroidery']){
 const r=await request('https://www.ofneeds.com'+path);assert.equal(r.status,200,path);assert.equal(r.headers.get('x-robots-tag'),null);
 const html=await r.text();assert.match(html,/<meta name="robots" content="index, follow, max-image-preview:large"/);
 assert.ok(html.includes('rel="canonical" href="https://www.ofneeds.com'+path+'"'));
 assert.ok(!html.includes('127.0.0.1'));
}
for(const url of ['http://www.ofneeds.com/corporate-apparel?utm_source=test','https://ofneeds.com/corporate-apparel?utm_source=test']){
 const r=await request(url);assert.equal(r.status,301);assert.equal(r.headers.get('location'),'https://www.ofneeds.com/corporate-apparel?utm_source=test');
}
const preview=await request('https://staging.ofneeds.com/');assert.equal(preview.headers.get('x-robots-tag'),'noindex, follow');
assert.match(await preview.text(),/<meta name="robots" content="noindex, follow"/);
for (const path of ['/products?q=polo', '/products?category=Corporate+Apparel', '/catalogues?category=Apparel', '/products?page=999', '/contact?catalogue=Reference', '/workspace']) {
 const response = await request('https://www.ofneeds.com' + path);
 assert.equal(response.status, 200);
 assert.equal(response.headers.get('x-robots-tag'), 'noindex, follow', path);
 assert.match(await response.text(), /<meta name="robots" content="noindex, follow"/, path);
}
const paginated = await request('https://www.ofneeds.com/products?page=2&utm_source=test');
assert.equal(paginated.headers.get('x-robots-tag'), null);
assert.match(await paginated.text(), /rel="canonical" href="https:\/\/www\.ofneeds\.com\/products\?page=2"/);
const robots = await (await request('https://www.ofneeds.com/robots.txt')).text();
const groups = robots.trim().split(/\n\n+/);
assert.ok(groups.some(group => group.includes('User-agent: OAI-SearchBot') && group.includes('Allow: /') && group.includes('Disallow: /api/')));
assert.ok(groups.some(group => group.includes('User-agent: GPTBot') && group.endsWith('Disallow: /')));
assert.ok(!robots.includes('Disallow: /products'));
const sitemap = await (await request('https://www.ofneeds.com/sitemap.xml')).text();
assert.match(sitemap, /<sitemapindex\b/);
assert.equal((sitemap.match(/<sitemap>/g) ?? []).length, 6);
const archive = await (await request('https://www.ofneeds.com/sitemap-catalogues.xml')).text();
assert.match(archive, /<loc>https:\/\/www\.ofneeds\.com\/catalogues<\/loc>/);
assert.doesNotMatch(archive, /\/catalogues\/archive-/);
const targets = [
 '/corporate-gifts',
 '/corporate-gifting-bangalore',
 '/customized-corporate-gifts',
 '/corporate-apparel',
 '/customized-t-shirts',
 '/corporate-polo-t-shirts',
 '/customized-jackets',
 '/customized-hoodies',
 '/corporate-uniforms',
 '/employee-welcome-kits-bangalore',
 '/corporate-laptop-bags',
 '/customized-water-bottles',
 '/corporate-diaries',
 '/customized-pens',
 '/corporate-trophies',
 '/corporate-gift-hampers',
 '/premium-corporate-gifts',
 '/corporate-gifts-for-clients',
 '/employee-recognition-gifts',
 '/diwali-corporate-gifts',
 '/new-year-corporate-gifts',
 '/eco-friendly-corporate-gifts',
 '/corporate-gifts-under-500',
 '/corporate-gifts-under-1000',
 '/corporate-gifts-under-2000',
 '/catalogues',
];
const moves = [
 ['/corporate-tshirts-bangalore', '/customized-t-shirts'],
 ['/corporate-polo-tshirts', '/corporate-polo-t-shirts'],
 ['/corporate-jackets-bangalore', '/customized-jackets'],
 ['/customized-corporate-hoodies', '/customized-hoodies'],
 ['/corporate-water-bottles', '/customized-water-bottles'],
 ['/corporate-notebooks-diaries', '/corporate-diaries'],
 ['/corporate-pens', '/customized-pens'],
 ['/corporate-trophies-awards', '/corporate-trophies'],
 ['/festive-corporate-gifts', '/corporate-gift-hampers'],
 ['/premium-gifts', '/premium-corporate-gifts'],
 ['/client-gifts', '/corporate-gifts-for-clients'],
 ['/employee-gifts', '/employee-recognition-gifts'],
 ['/diwali-gifts', '/diwali-corporate-gifts'],
 ['/new-year-gifts', '/new-year-corporate-gifts'],
];
const categories = await (await request('https://www.ofneeds.com/sitemap-categories.xml')).text();
for (const path of targets) {
 const url = 'https://www.ofneeds.com' + path;
 const response = await request(url);
 assert.equal(response.status, 200, path);
 assert.equal(response.headers.get('x-robots-tag'), null, path);
 assert.ok((await response.text()).includes('rel="canonical" href="' + url + '"'), path);
 const listing = path === '/catalogues' ? archive : categories;
 assert.equal(listing.split('<loc>' + url + '</loc>').length - 1, 1, path);
}
for (const [previous, path] of moves) {
 const suffix = '?utm_source=migration-test';
 const response = await request('https://www.ofneeds.com' + previous + suffix);
 assert.equal(response.status, 301, previous);
 assert.equal(response.headers.get('location'), path + suffix, previous);
 assert.ok(!categories.includes('<loc>https://www.ofneeds.com' + previous + '</loc>'), previous);
}
console.log('PASS: production SSR, paginated canonicals, filter noindex, host redirects, crawler rules, sitemap groups, 26 preferred URLs and 14 campaign-preserving redirects.');
