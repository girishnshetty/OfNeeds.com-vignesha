export type AnalyticsEvent = 'Product Viewed' | 'Category Viewed' | 'Catalogue Previewed' | 'Catalogue Downloaded' | 'Quote Started' | 'Product Added to Quote' | 'Quote Submitted' | 'Contact Submitted' | 'Product Enquiry' | 'Quick Enquiry Prepared' | 'WhatsApp Clicked' | 'Phone Clicked' | 'Email Clicked' | 'Welcome Kit Enquiry';
declare global {
 interface Window {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[])=>void;
  ofneedsAnalyticsAllowed?: boolean;
  ofneedsAnalyticsMode?: 'gtag'|'gtm';
  ofneedsAdsDestination?: string;
 }
}
const eventNames:Record<AnalyticsEvent,string>={
 'Product Viewed':'product_view','Category Viewed':'category_view',
 'Catalogue Previewed':'catalogue_preview','Catalogue Downloaded':'catalogue_download','Quote Started':'quote_requested',
 'Product Added to Quote':'add_to_quote','Quote Submitted':'quote_request_submitted',
 'Contact Submitted':'contact_form_submitted','Product Enquiry':'product_enquiry',
 'Quick Enquiry Prepared':'enquiry_prepared','WhatsApp Clicked':'whatsapp_click',
 'Phone Clicked':'phone_click','Email Clicked':'email_click','Welcome Kit Enquiry':'welcome_kit_enquiry'
};
export function track(name: AnalyticsEvent, data: { product_id?: string; category_id?: string; catalogue_id?: string; item_count?: number } = {}) {
	if (typeof window === 'undefined') return;
	const allowed = Object.fromEntries(Object.entries(data).filter(([key, value]) =>
		['product_id', 'category_id', 'catalogue_id', 'item_count'].includes(key) &&
		(typeof value === 'number' || (typeof value === 'string' && /^[a-zA-Z0-9_-]{1,100}$/.test(value)))));
	window.dispatchEvent(new CustomEvent('ofneeds:analytics', { detail: { event: name, ...allowed } }));
	if(window.ofneedsAnalyticsAllowed){
  const event=eventNames[name];const payload={...allowed,page_location:location.origin+location.pathname};
  if(window.ofneedsAnalyticsMode==='gtm')window.dataLayer?.push({event,...payload});
  else if(window.gtag){window.gtag('event',event,payload);if(name==='Quote Submitted'&&window.ofneedsAdsDestination)window.gtag('event','conversion',{send_to:window.ofneedsAdsDestination});}
 }
}
const confirmedConversions=new Set<string>();
export function trackQuoteSuccess(leadId?:string, audience = 'buyer'){
 if(!leadId||typeof window==='undefined'||!window.ofneedsAnalyticsAllowed||confirmedConversions.has(leadId))return;
 let previous:string[]=[];try{const value=JSON.parse(sessionStorage.getItem('ofneeds-confirmed-conversions-v1')||'[]');if(Array.isArray(value))previous=value.filter(id=>typeof id==='string').slice(-100);}catch{/* Current-page suppression remains available. */}
 if(previous.includes(leadId))return;
 confirmedConversions.add(leadId);try{sessionStorage.setItem('ofneeds-confirmed-conversions-v1',JSON.stringify([...previous,leadId].slice(-100)));}catch{/* Do not send contact details as a conversion key. */}
 track(audience === 'buyer' ? 'Quote Submitted' : 'Contact Submitted');
}
