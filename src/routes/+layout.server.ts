import { env } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';
import { webhookReady } from '$lib/server/leads';
import {dev} from '$app/environment';
import {leadStorageDirectory} from '$lib/server/lead-store';
import {seoFor} from '$lib/data/seo-pages';
import {isIndexable, isPublicSeoUrl, productPaginationNumber} from '$lib/server/indexing';
import {localBusinessDetails} from '$lib/server/local-seo';
import type { LayoutServerLoad } from './$types';
const storageReady=()=>{try{return Boolean(leadStorageDirectory(env.LEAD_STORAGE_DIR,dev));}catch{return false;}};
export const load: LayoutServerLoad = ({url}) => ({
 quoteEnabled: webhookReady(env.LEAD_WEBHOOK_URL)||storageReady(),
 seoProfile:seoFor(url.pathname)??null,
 indexable:isIndexable(url.hostname,dev,env.SEO_ENVIRONMENT) && isPublicSeoUrl(url) && seoFor(url.pathname)?.index !== false,
 productPage:productPaginationNumber(url),
 localBusiness:localBusinessDetails(),
 bingVerification:env.BING_SITE_VERIFICATION||'',
	googleVerification: env.GOOGLE_SITE_VERIFICATION || ''
	, analyticsId: /^G-[A-Z0-9]+$/.test(publicEnv.PUBLIC_GOOGLE_TAG_ID || '') ? publicEnv.PUBLIC_GOOGLE_TAG_ID : '',
 gtmId:/^GTM-[A-Z0-9]+$/.test(publicEnv.PUBLIC_GTM_ID||'')?publicEnv.PUBLIC_GTM_ID:'',
 adsId:/^AW-\d+$/.test(publicEnv.PUBLIC_GOOGLE_ADS_ID||'')?publicEnv.PUBLIC_GOOGLE_ADS_ID:'',
 adsLabel:/^[a-zA-Z0-9_-]{1,100}$/.test(publicEnv.PUBLIC_GOOGLE_ADS_CONVERSION_LABEL||'')?publicEnv.PUBLIC_GOOGLE_ADS_CONVERSION_LABEL:''
});
