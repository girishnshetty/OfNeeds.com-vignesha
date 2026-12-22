import assert from 'node:assert/strict';

export async function readPublicSitemap(base) {
 const response = await fetch(base + '/sitemap.xml');
 assert.equal(response.status, 200);
 assert.match(response.headers.get('content-type'), /application\/xml/);
 const index = await response.text();
 assert.match(index, /<sitemapindex xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
 const paths = [...index.matchAll(/<loc>https:\/\/www\.ofneeds\.com\/(sitemap-[a-z]+\.xml)<\/loc>/g)].map(match => '/' + match[1]);
 assert.deepEqual(paths.toSorted(), ['/sitemap-blog.xml', '/sitemap-brands.xml', '/sitemap-catalogues.xml', '/sitemap-categories.xml', '/sitemap-pages.xml', '/sitemap-products.xml']);
 const pages = await Promise.all(paths.map(async path => {
  const child = await fetch(base + path);
  assert.equal(child.status, 200, path);
  const xml = await child.text();
  assert.match(xml, /<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
  return [...xml.matchAll(/<url>.*?<\/url>/gs)].map(match => match[0]).join('');
 }));
 return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + pages.join('') + '</urlset>';
}
