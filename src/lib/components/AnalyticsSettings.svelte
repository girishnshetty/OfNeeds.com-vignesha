<script lang="ts">
 import {onMount} from 'svelte';
 import {afterNavigate} from '$app/navigation';
 import {campaignFromParams,savedCampaign} from '$lib/campaign';
 let {id='',gtmId='',adsId='',adsLabel=''}:{id?:string;gtmId?:string;adsId?:string;adsLabel?:string}=$props();
 let choice=$state<string|null>(null);let ready=$state(false);let settings=$state(false);let lastView='';let initialCampaign:Record<string,string>={};
 const consentKey='ofneeds-analytics-consent-v1';
 const configured=$derived(Boolean(id||gtmId||adsId));
 const cleanLocation=()=>location.origin+location.pathname;
 function view(){const path=cleanLocation();if(!ready||choice!=='granted'||lastView===path)return;lastView=path;const payload={page_location:path,page_title:document.title,page_referrer:document.referrer?new URL(document.referrer).origin:''};if(gtmId)window.dataLayer?.push({event:'page_view',...payload,...savedCampaign()});else window.gtag?.('event','page_view',payload);}
 function start(){
  if(ready||!configured)return;window.dataLayer=window.dataLayer||[];
  window.gtag=function(...args:unknown[]){window.dataLayer?.push(args);};
  window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  window.gtag('consent','update',{analytics_storage:'granted',ad_storage:adsId||gtmId?'granted':'denied',ad_user_data:'denied',ad_personalization:'denied'});
  const attribution=Object.keys(initialCampaign).length?initialCampaign:savedCampaign();try{if(Object.keys(attribution).length)sessionStorage.setItem('ofneeds-campaign-v1',JSON.stringify(attribution));}catch{/* The current campaign still applies in memory. */}
  const script=document.createElement('script');script.async=true;script.dataset.ofneedsAnalytics='true';
  if(gtmId){window.ofneedsAnalyticsMode='gtm';window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});script.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(gtmId);}
  else{window.ofneedsAnalyticsMode='gtag';const campaign:Record<string,string>={};for(const [param,field] of [['utm_source','campaign_source'],['utm_medium','campaign_medium'],['utm_campaign','campaign_name']])if(attribution[param])campaign[field]=attribution[param];window.gtag('js',new Date());if(id)window.gtag('config',id,{send_page_view:false,page_location:cleanLocation(),page_referrer:document.referrer?new URL(document.referrer).origin:'',allow_google_signals:false,allow_ad_personalization_signals:false,...campaign});if(adsId)window.gtag('config',adsId,{allow_ad_personalization_signals:false});window.ofneedsAdsDestination=adsId&&adsLabel?adsId+'/'+adsLabel:undefined;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id||adsId);}
  document.head.append(script);ready=true;view();
 }
 function choose(value:string){choice=value;settings=false;try{localStorage.setItem(consentKey,value);}catch{/* Current choice applies without storage. */}window.ofneedsAnalyticsAllowed=value==='granted';if(value==='granted'){start();window.gtag?.('consent','update',{analytics_storage:'granted',ad_storage:adsId||gtmId?'granted':'denied',ad_user_data:'denied',ad_personalization:'denied'});lastView='';view();}else{window.gtag?.('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});try{sessionStorage.removeItem('ofneeds-campaign-v1');}catch{/* Optional storage may be unavailable. */}for(const cookie of document.cookie.split(';')){const key=cookie.trim().split('=')[0];if(/^_ga(?:_|$)|^_gcl_/.test(key))for(const domain of ['',location.hostname,'.'+location.hostname,'.'+location.hostname.split('.').slice(-2).join('.')])document.cookie=key+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'');}}}
 onMount(()=>{initialCampaign=campaignFromParams(new URL(location.href).searchParams);try{choice=localStorage.getItem(consentKey);}catch{choice=null;}window.ofneedsAnalyticsAllowed=choice==='granted';if(choice==='granted')start();const open=()=>settings=true;window.addEventListener('ofneeds:analytics-settings',open);return()=>{window.removeEventListener('ofneeds:analytics-settings',open);window.ofneedsAnalyticsAllowed=false;};});
 afterNavigate(()=>{if(ready&&choice==='granted')view();});
</script>
{#if configured&&(choice===null||settings)}<aside class="consent-panel" aria-label="Website measurement preferences"><h2>Useful insights. Your choice.</h2><p>Optional analytics and conversion measurement help us understand which pages and enquiries are useful. Campaign source labels may be retained for this visit. Contact details and enquiry text are excluded. You can change your choice in the footer.</p><div class="consent-actions"><button class="button button-outline" type="button" onclick={()=>choose('denied')}>Keep essential only</button><button class="button" type="button" onclick={()=>choose('granted')}>Allow measurement</button></div></aside>{/if}
