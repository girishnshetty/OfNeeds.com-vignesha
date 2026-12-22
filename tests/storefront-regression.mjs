// Read-only checks for the redesigned storefront and new collection routes.
import assert from 'node:assert/strict';
import { readPublicSitemap } from './helpers/read-sitemap.mjs';
import fs from 'node:fs';
const base=process.argv[2]||'http://127.0.0.1:5175';assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname));
const newRoutes=['corporate-laptop-bags','customized-printing-products','corporate-polo-t-shirts','round-neck-corporate-tshirts','corporate-shirts','customized-hoodies','corporate-uniforms','customized-corporate-caps','corporate-joining-kits','customized-corporate-gifts'];
const graph=html=>[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(m=>JSON.parse(m[1])['@graph']);
const sitemap=await readPublicSitemap(base);
const titles=new Set();
for(const slug of newRoutes){
 const response=await fetch(base+'/'+slug);assert.equal(response.status,200,slug);const html=await response.text();
 assert.equal([...html.matchAll(/<h1\b/g)].length,1);const title=html.match(/<title>(.*?)<\/title>/s)?.[1];assert.ok(title&&!titles.has(title));titles.add(title);
 assert.ok(html.includes(`rel="canonical" href="https://www.ofneeds.com/${slug}"`));assert.ok(sitemap.includes(`<loc>https://www.ofneeds.com/${slug}</loc>`));
 const schemas=graph(html);const faq=schemas.find(s=>s['@type']==='FAQPage');assert.equal(faq.mainEntity.length,2);for(const q of faq.mainEntity)assert.ok(html.includes(q.name.replaceAll('&','&amp;')));
 assert.ok(!schemas.some(s=>s['@type']==='AggregateRating'));assert.ok(html.includes('Discuss this collection'));
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Unique IDs: '+slug);
}
const unknown=await(await fetch(base+'/products/t-shirts')).text();const product=graph(unknown).find(s=>s['@type']==='Product');assert.ok(product);assert.ok(!product.offers&&!product.aggregateRating,'Unpriced product has no invented offer or rating');assert.ok(!unknown.includes('Confirm for your chosen model'),'No placeholder specification table');
const kit=graph(await(await fetch(base+'/products/welcome-kit-1')).text()).find(s=>s['@type']==='Product');assert.equal(kit.offers.price,599);assert.ok(!kit.offers.availability,'No invented availability');
const search=await(await fetch(base+'/products?q=notebooks')).text();assert.ok(search.includes('1 selection'),'Search works in server-rendered HTML');
const empty=await(await fetch(base+'/products?budget=under-500')).text();assert.ok(empty.includes('Request a curated selection'));assert.ok(empty.includes('budget=Under%20%E2%82%B9500'));
const contact=await(await fetch(base+'/contact?budget=Under%20%E2%82%B9500')).text();assert.ok(contact.includes('Preferred budget: Under ₹500'));assert.ok(contact.includes('Preparing a brief does not submit it'));assert.ok(contact.includes('https://tally.so/r/OD0ZV7'));assert.ok(contact.includes('id="detailed-quote"'));
const home=await(await fetch(base+'/')).text();assert.ok(graph(home).some(s=>s['@type']==='FAQPage'));assert.ok(!home.includes('googletagmanager.com'),'No tracker without configuration');
const kitBrief='Custom welcome-kit enquiry\nRecipients: 50\nPreferred contents: Apparel, Notebook & pen\nDelivery city: Bengaluru';
const kitContact=await(await fetch(base+'/contact?interest=custom-kit&kitBrief='+encodeURIComponent(kitBrief))).text();
const detailedRequirement=kitContact.match(/<textarea[^>]*id="quote-product"[^>]*>(.*?)<\/textarea>/s)?.[1];
assert.ok(detailedRequirement?.includes('Recipients: 50')&&detailedRequirement.includes('Delivery city: Bengaluru'),'Kit brief survives the handoff to the detailed enquiry');
const teams=await(await fetch(base+'/hr-procurement-gifting')).text();assert.equal([...teams.matchAll(/role="tabpanel"/g)].length,6,'All team solutions remain in server-rendered HTML');
const response=await fetch(base+'/');assert.equal(response.headers.get('x-content-type-options'),'nosniff');assert.equal(response.headers.get('x-frame-options'),'SAMEORIGIN');
const data={result:'passed',newCollectionPages:newRoutes.length,productSchema:'verified prices only',serverSearch:'passed',budgetContext:'passed',quickEnquiry:'prepared, never reported sent',securityHeaders:'retained'};
fs.mkdirSync('../work',{recursive:true});fs.writeFileSync('../work/storefront-regression.json',JSON.stringify(data,null,2));console.log(JSON.stringify(data,null,2));
