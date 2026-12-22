import type { Handle } from '@sveltejs/kit';
import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { isIndexable, isPublicSeoUrl } from '$lib/server/indexing';
import { seoFor } from '$lib/data/seo-pages';
export const handle: Handle = async ({ event, resolve }) => {
	if (!dev && env.SEO_ENVIRONMENT !== 'preview' && ['ofneeds.com','www.ofneeds.com'].includes(event.url.hostname) && (event.url.hostname !== 'www.ofneeds.com' || event.url.protocol !== 'https:')) {
		return new Response(null,{status:301,headers:{Location:'https://www.ofneeds.com'+event.url.pathname+event.url.search}});
	}
	const response = await resolve(event);
	if (!isIndexable(event.url.hostname, dev, env.SEO_ENVIRONMENT) || !isPublicSeoUrl(event.url) || seoFor(event.url.pathname)?.index === false || response.status >= 400) {
	 const directive = response.headers.get('X-Robots-Tag');
	 if (!directive?.includes('noindex')) response.headers.set('X-Robots-Tag', 'noindex, follow');
	}
	response.headers.set('X-Content-Type-Options', 'nosniff');
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
	response.headers.set('X-Frame-Options', 'SAMEORIGIN');
	if (event.request.method === 'POST') response.headers.set('Cache-Control', 'no-store');
	return response;
};
