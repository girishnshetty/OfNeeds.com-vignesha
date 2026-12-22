// Read-only local SEO crawl. No external forms, tracking accounts or messages are contacted.
import assert from 'node:assert/strict';
import { readPublicSitemap } from './helpers/read-sitemap.mjs';
import fs from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {loadTypescript} from './helpers/load-typescript.mjs';
const base=process.argv[2]||'http://127.0.0.1:5174';
assert.ok(['127.0.0.1','localhost'].includes(new URL(base).hostname));
const origin='https://www.ofneeds.com';
const previewOrigin = new URL(base).origin;
const {permanentSeoRedirects}=await loadTypescript('src/lib/data/seo-redirects.ts');
const decode=v=>v.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(m=>[m[1],decode(m[2])]));

function* internalLinks(html, path, followOnly = false) {
 for (const [tag] of html.matchAll(/<a\b[^>]*>/g)) {
  const { href, rel } = attrs(tag);
  if (!href || (followOnly && rel?.toLowerCase().split(/\s+/).includes('nofollow'))) continue;
  const target = new URL(href, base + path);
  if (target.origin === previewOrigin || target.origin === origin) yield target;
 }
}
const xml=await readPublicSitemap(base);
assert.match(xml,/^<\?xml version="1.0" encoding="UTF-8"\?><urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
const routes=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(decode(m[1])));
assert.equal(new Set(routes.map(u=>u.href)).size,routes.length);
assert.ok(routes.every(u=>u.origin===origin&&!u.search&&!u.hash));
const titles=new Set(),descriptions=new Set(),documents=new Map(),links=new Set(),assets=new Set(),rows=[];
const uniqueMetadata = new Set(['description', 'robots', 'og:title', 'og:description', 'og:url', 'og:image',
 'twitter:title', 'twitter:description', 'twitter:image']);
let cursor=0,schemas=0,images=0;
async function worker(){while(cursor<routes.length){const route=routes[cursor++].pathname;
 const response=await fetch(base+route,{redirect:'manual'});assert.equal(response.status,200,route);
 assert.equal(response.headers.get('x-robots-tag'),'noindex, follow',route+' preview header');
 const html=await response.text();documents.set(route,html);
 const meta = new Map();
 for (const [tag] of html.matchAll(/<meta\b[^>]*>/g)) {
  const { name, property, content } = attrs(tag);
  const key = name || property;
  if (uniqueMetadata.has(key)) assert.ok(!meta.has(key), route + ' one ' + key + ' meta tag');
  meta.set(key, content);
 }
 const titleElements = [...html.matchAll(/<title>(.*?)<\/title>/gs)];
 assert.equal(titleElements.length, 1, route + ' one title element');
 const title=decode(titleElements[0][1]);assert.ok(title&&!titles.has(title),route+' unique title');titles.add(title);
 const description=meta.get('description');assert.ok(description&&!descriptions.has(description),route+' unique description');descriptions.add(description);
 assert.equal([...html.matchAll(/<h1\b/g)].length,1,route+' one initial H1');
 const canon=[...html.matchAll(/<link\b[^>]*>/g)].map(m=>attrs(m[0])).filter(a=>a.rel==='canonical');assert.equal(canon.length,1);assert.equal(canon[0].href,origin+route);
 assert.equal(meta.get('robots'),'noindex, follow');assert.ok(!meta.has('keywords'));
 for(const [key,value]of [['og:title',title],['og:description',description],['og:url',origin+route],['twitter:title',title],['twitter:description',description]])assert.equal(meta.get(key),value,route+' '+key);
 assert.equal(meta.get('twitter:image'),meta.get('og:image'));assert.equal(new URL(meta.get('og:image')).origin,origin);assert.ok(meta.get('og:image:alt'));
 const graph=[...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap(m=>JSON.parse(m[1])['@graph']);assert.ok(graph.length);schemas+=graph.length;
 assert.equal(graph.filter(s=>s['@type']==='Organization').length,1);assert.ok(graph.some(s=>s['@type']==='BreadcrumbList'));
 for(const schema of graph)assert.ok(!JSON.stringify(schema).includes('127.0.0.1'));
 assert.ok(!graph.some(s=>['AggregateRating','Review'].includes(s['@type'])),'No invented review-rich-result markup');
 if(route.startsWith('/products/')&&!route.includes('welcome-kit-'))assert.ok(!graph.some(s=>s['@type']==='Product'||s['@type']==='Offer'),'Generic enquiries are not merchant offers');
 if(route.startsWith('/insights/')){assert.equal(meta.get('og:type'),'article');const a=graph.find(s=>['Article','BlogPosting'].includes(s['@type']));assert.ok(a?.author&&a?.datePublished&&a?.dateModified&&a?.image);}
 for (const url of internalLinks(html, route)) links.add(url.pathname + url.hash);
 for(const m of html.matchAll(/<img\b[^>]*>/g)){const a=attrs(m[0]);assert.ok(Object.hasOwn(a,'alt'),route+' image alt');assert.ok(Number(a.width)>0&&Number(a.height)>0,route+' reserved image dimensions');if(a.src?.startsWith('/'))assets.add(a.src);images++;}
 assets.add(new URL(meta.get('og:image')).pathname);
 const h1=decode(html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]+>/g,'')).trim();
 const lastmod=xml.match(new RegExp('<loc>'+origin.replaceAll('.','\\.')+route+'</loc><lastmod>([^<]+)</lastmod>'))?.[1]||'';
 rows.push({path:route,title,description,h1,canonical:canon[0].href,robots:meta.get('robots'),schemaTypes:[...new Set(graph.map(s=>s['@type']))].join('; '),lastmod,htmlBytes:Buffer.byteLength(html),htmlGzipBytes:gzipSync(html).length});
}}
await Promise.all(Array.from({length:4},worker));
const redirects = new Map();
for (const href of links) {
 const url = new URL(href, base);
 let html = documents.get(url.pathname);
 if (!html) {
  const response = await fetch(base + url.pathname);
  assert.equal(response.status, 200, 'Internal link ' + href);
  assert.equal(new URL(response.url).origin, previewOrigin, 'Internal link stays on site ' + href);
  if (response.headers.get('content-type')?.includes('text/html')) {
   html = await response.text();
   const path = new URL(response.url).pathname;
   if (path !== url.pathname) redirects.set(url.pathname, path);
   documents.set(path, html);
  }
 }
 if (url.hash && html) assert.ok(html.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), 'Fragment ' + href);
}
let assetCursor=0;const assetList=[...assets];await Promise.all(Array.from({length:5},async()=>{while(assetCursor<assetList.length){const asset=assetList[assetCursor++];const response=await fetch(base+asset,{method:'HEAD'});assert.equal(response.status,200,asset);assert.ok(response.headers.get('content-type')?.startsWith('image/'),asset);}}));
for(const [slug,target]of Object.entries(permanentSeoRedirects)){const r=await fetch(base+'/'+slug,{redirect:'manual'});assert.equal(r.status,301,slug);assert.equal(r.headers.get('location'),target);assert.ok(!routes.some(u=>u.pathname==='/'+slug));}
for(const path of ['/does-not-exist-seo-test','/products/unknown-product','/insights/unknown-article'])assert.equal((await fetch(base+path)).status,404);
const campaign=await(await fetch(base+'/corporate-apparel?utm_source=seo-test&filter=navy')).text();assert.ok(campaign.includes('rel="canonical" href="'+origin+'/corporate-apparel"'));
const trailing=await fetch(base+'/corporate-apparel/',{redirect:'manual'});assert.equal(trailing.status,308);
const robots=await(await fetch(base+'/robots.txt')).text();assert.ok(robots.includes('Sitemap: '+origin+'/sitemap.xml'));assert.ok(robots.includes('Disallow: /workspace'));assert.ok(!robots.includes('Disallow: /products'));
// Traverse HTML links from the homepage. A self-link or a disconnected group cannot satisfy this check.
const pending = ['/'];
const reachable = new Set(pending);
for (const path of pending) {
 const html = documents.get(path);
 if (!html) continue;
 for (const url of internalLinks(html, path, true)) {
  const next = redirects.get(url.pathname) ?? url.pathname;
  if (reachable.has(next) || !documents.has(next)) continue;
  pending.push(next);
  reachable.add(next);
 }
}
const unreachable = routes.map(url => url.pathname).filter(path => !reachable.has(path));
assert.deepEqual(unreachable, [], 'Every sitemap page must be reachable through HTML links from the homepage');
const report={testedAt:new Date().toISOString(),base,pages:rows.length,homepageReachablePages:routes.length-unreachable.length,uniqueTitles:titles.size,uniqueDescriptions:descriptions.size,internalLinks:links.size,imageSources:assets.size,imageElements:images,structuredDataNodes:schemas,permanentAliases:Object.keys(permanentSeoRedirects).length,previewNoindex:true,productionCanonicalOrigin:origin,failures:[]};
await fs.mkdir('docs',{recursive:true});await fs.writeFile('docs/seo-validation.json',JSON.stringify(report,null,2)+'\n');
const keys=['path','title','description','h1','canonical','robots','schemaTypes','lastmod','htmlBytes','htmlGzipBytes'];const quote=s=>'"'+String(s).replaceAll('"','""')+'"';
await fs.writeFile('docs/seo-metadata.csv',[keys.map(quote).join(','),...rows.sort((a,b)=>a.path.localeCompare(b.path)).map(row=>keys.map(k=>quote(row[k])).join(','))].join('\n')+'\n');
console.log(JSON.stringify(report,null,2));
