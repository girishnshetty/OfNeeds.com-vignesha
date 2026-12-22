import type { ParamMatcher } from '@sveltejs/kit';
export const match: ParamMatcher = value => /^sitemap-(pages|categories|products|brands|blog|catalogues)$/.test(value);
