import test from 'node:test';
import assert from 'node:assert/strict';
import {loadTypescript} from './helpers/load-typescript.mjs';
const {cleanCampaign,campaignFromParams}=await loadTypescript('src/lib/campaign.ts');
const {kitQueryPrefill}=await loadTypescript('src/lib/kit-brief.ts');
const {track,trackQuoteSuccess}=await loadTypescript('src/lib/analytics.ts');
test('campaign attribution excludes contact details, URLs, unknown keys and oversized values',()=>{
 assert.deepEqual(cleanCampaign({utm_source:'google',utm_medium:'cpc',utm_campaign:'corporate_apparel',email:'buyer@example.test',gclid:'not-retained'}),{utm_source:'google',utm_medium:'cpc',utm_campaign:'corporate_apparel'});
 assert.deepEqual(campaignFromParams(new URLSearchParams({utm_source:'buyer@example.test',utm_medium:'https://example.test',utm_campaign:'x'.repeat(101)})),{});
 assert.deepEqual(cleanCampaign(null),{});assert.deepEqual(cleanCampaign(['google']),{});
});
test('kit handoff retains structured requirements and rejects invalid quantities, prices and dates',()=>{
 const params=new URLSearchParams({interest:'custom-kit',kitBrief:'Custom welcome-kit enquiry\nRecipients: 50\nBudget per recipient: INR 1000\nDelivery city: Bengaluru\nRequested date: 2027-01-12'});
 assert.deepEqual(kitQueryPrefill(params),{requirement:params.get('kitBrief'),quantity:'50',budget:'1000',deliveryCity:'Bengaluru',deliveryDate:'2027-01-12'});
 assert.equal(kitQueryPrefill(new URLSearchParams({interest:'custom-kit',kitQuantity:'-2',kitBudget:'Infinity',kitDate:'2027-02-30'})).deliveryDate,'');
 assert.equal(kitQueryPrefill(new URLSearchParams({interest:'custom-kit',kitQuantity:'1e7'})).quantity,'');
 assert.equal(kitQueryPrefill(new URLSearchParams({interest:'custom-kit',kitBrief:'x'.repeat(2000)})).requirement.length,1500);
});
test('confirmed quote conversion is emitted once, never for prepared drafts or without consent',()=>{
 const calls=[];const storage=new Map();const original={window:globalThis.window,location:globalThis.location,sessionStorage:globalThis.sessionStorage};
 globalThis.window={dispatchEvent(){},ofneedsAnalyticsAllowed:false,ofneedsAnalyticsMode:'gtag',ofneedsAdsDestination:'AW-123/test_label',gtag:(...args)=>calls.push(args)};
 globalThis.location={origin:'https://www.ofneeds.com',pathname:'/contact',search:'?email=private@example.test'};
 globalThis.sessionStorage={getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)};
 try{
  trackQuoteSuccess('unconsented-lead');assert.equal(calls.length,0);assert.equal(storage.size,0);
  window.ofneedsAnalyticsAllowed=true;track('Quick Enquiry Prepared',{item_count:1});assert.equal(calls.filter(c=>c[1]==='conversion').length,0);
  trackQuoteSuccess('confirmed-lead');trackQuoteSuccess('confirmed-lead');
  assert.equal(calls.filter(c=>c[1]==='quote_request_submitted').length,1);assert.equal(calls.filter(c=>c[1]==='conversion').length,1);
  trackQuoteSuccess('other-lead','supplier');assert.equal(calls.filter(c=>c[1]==='contact_form_submitted').length,1);assert.equal(calls.filter(c=>c[1]==='conversion').length,1);
  track('Product Viewed',{product_id:'notebooks',email:'private@example.test'});assert.ok(!JSON.stringify(calls).includes('private@example.test'));assert.equal(calls.at(-1)[2].page_location,'https://www.ofneeds.com/contact');
 }finally{for(const [key,value] of Object.entries(original)){if(value===undefined)delete globalThis[key];else globalThis[key]=value;}}
});
