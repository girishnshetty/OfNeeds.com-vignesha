import { sitemapFor, type SitemapGroup } from '$lib/server/seo-sitemaps';
import type { RequestHandler } from './$types';
export const GET: RequestHandler = ({ params }) => sitemapFor(params.sitemap.slice('sitemap-'.length) as SitemapGroup);
