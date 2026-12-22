<script lang="ts">
 import { page } from '$app/state';
 import { quote, quoteSummary } from '$lib/quote';
 import { whatsappUrl, site } from '$lib/data/site';
 import { track } from '$lib/analytics';
 import { giftQueryPrefill } from '$lib/gift-query';
 import Icon from './Icon.svelte';
 let {idPrefix='quick'}:{idPrefix?:string}=$props();
 let name=$state(''); let phone=$state(''); let requirement=$state(''); let message=$state(''); let error=$state(''); let preparedSummary=$state('');
 const summary=$derived(quoteSummary($quote));
 const preparedKit=$derived(page.url.searchParams.get('interest')==='custom-kit'&&Boolean(page.url.searchParams.get('kitBrief')));
 const context=$derived(page.url.searchParams.get('kitBrief')?.slice(0,1500) || (page.url.searchParams.get('budget') ? 'Preferred budget: '+page.url.searchParams.get('budget') : page.url.searchParams.get('collection') ? 'Interested in: '+page.url.searchParams.get('collection') : page.url.searchParams.get('interest')==='gift-cards' ? giftQueryPrefill(page.url.searchParams).requirement || 'Gift card sourcing enquiry' : page.url.searchParams.get('brand') ? 'Preferred brand: '+page.url.searchParams.get('brand') : page.url.searchParams.get('catalogue') ? 'Catalogue enquiry: '+page.url.searchParams.get('catalogue') : page.url.searchParams.get('interest')==='custom-kit' ? 'Custom welcome-kit enquiry' : ''));
 function prepare(event:SubmitEvent){
  event.preventDefault();error='';message='';
  const digits=phone.replace(/\D/g,'');
  if(!name.trim()||digits.length<8||digits.length>15||!/^\+?[\d\s().-]+$/.test(phone)||(!requirement.trim()&&!summary&&!preparedKit)){error='Please add your name, a valid contact number and a short requirement.';return;}
  message=`Hi OfNeeds, please help with a corporate gifting enquiry.\n\nName: ${name.trim()}\nContact: ${phone.trim()}\n${context?context+'\n':''}Requirement: ${requirement.trim()||(preparedKit?'Kit requirements listed above':'Products listed below')}${summary?'\n\nMy shortlist:\n'+summary:''}\n\nPlease confirm suitable options, specifications, pricing and delivery.`;
  track('Quick Enquiry Prepared',{item_count:$quote.length});
  preparedSummary=summary+context;
 }
</script>
<div class="quick-enquiry" id={idPrefix+'-enquiry'}>
 <div><p class="eyebrow">A good brief starts a conversation</p><h2>Let’s find your<br/><em>next great gift.</em></h2><p>Tell us a little about your team or occasion. We’ll help you explore the right products, branding and packaging.</p><a class="text-link" href={'tel:'+site.phoneLink}><Icon name="phone" size={18}/>{site.phone}</a><a class="text-link" href={'mailto:'+site.email}><Icon name="mail" size={18}/>{site.email}</a><p class="quick-location">Bengaluru based · Delivery planning across India</p></div>
 <div class="quick-panel"><h3>What do you have in mind?</h3><p>Start with a few details. You can share the rest in conversation.</p>{#if context}<p class="quick-context">{context}</p>{/if}{#if $quote.length}<p class="quick-context">{$quote.length} selected {$quote.length===1?'product':'products'} will be included in your brief.</p>{/if}
 <form onsubmit={prepare} oninput={()=>{message='';error='';}}>
 <div class="quick-fields"><label for={idPrefix+'-name'}>Your name<input id={idPrefix+'-name'} autocomplete="name" required maxlength="200" bind:value={name}/></label><label for={idPrefix+'-phone'}>Phone / WhatsApp number<input id={idPrefix+'-phone'} type="tel" autocomplete="tel" required maxlength="30" bind:value={phone}/></label></div>
 <label for={idPrefix+'-requirement'}>Your requirement{#if !summary&&!preparedKit} <span aria-hidden="true">*</span>{/if}<textarea id={idPrefix+'-requirement'} rows="3" maxlength="2000" required={!summary&&!preparedKit} placeholder="For example: welcome kits for 50 new joiners, with our logo." bind:value={requirement}></textarea></label>
 {#if error}<p role="alert" class="quick-error">{error}</p>{/if}
 <button class="button" type="submit">Prepare WhatsApp Enquiry <Icon size={17}/></button><p class="quick-note">Review your message, then choose to open and send it on WhatsApp. Preparing a brief does not submit it.</p>
 </form>
 {#if message&&preparedSummary===summary+context}<div class="quick-ready" role="status"><h4>Your brief is ready</h4><p>Open WhatsApp to review and send it to OfNeeds.</p><a class="button" href={whatsappUrl(message)} target="_blank" rel="external noopener noreferrer">Continue on WhatsApp <Icon size={16}/></a></div>{/if}
 <a class="text-link" href={site.tally} target="_blank" rel="external noopener noreferrer">Prefer a form? Send an enquiry online <Icon size={15}/></a>
 </div>
</div>
<style>
 .quick-enquiry{display:grid;grid-template-columns:.9fr 1.1fr;gap:85px;align-items:start}.quick-enquiry h2{font-size:clamp(34px,4vw,50px);line-height:1.12;margin-bottom:24px}.quick-enquiry h2 em{font-family:Georgia,serif;font-weight:400}.quick-enquiry>div>p:not(.eyebrow){font-size:15px;max-width:420px}.quick-enquiry .text-link{display:flex;gap:12px;width:fit-content;font-size:14px}.quick-location{margin-top:20px;font-size:12px!important}.quick-panel{background:white;border:1px solid var(--line);border-radius:12px;padding:32px}.quick-panel h3{font-size:22px;margin-bottom:12px}.quick-panel>p{font-size:13px!important}.quick-fields{display:grid;grid-template-columns:1fr 1fr;gap:16px}.quick-panel label{display:block;font-size:12px;font-weight:600;margin-bottom:18px;color:var(--navy)}.quick-panel input,.quick-panel textarea{display:block;width:100%;border:1px solid #cbd5dd;border-radius:6px;background:#fff;padding:12px;margin-top:8px;font-size:16px;color:var(--navy)}.quick-panel textarea{resize:vertical;min-height:100px}.quick-note{font-size:11px;line-height:1.65;margin:14px 0;color:var(--muted)}.quick-context{padding:12px;background:#f1f5f5;border-radius:6px;font-size:12px}.quick-ready{padding:20px;background:#edf6f1;border:1px solid #bdd6c7;border-radius:8px;margin:16px 0}.quick-ready p{font-size:13px;margin:8px 0 14px}.quick-error{color:#a22c2c;font-size:13px}.quick-ready .button{font-size:12px}
 @media(max-width:800px){.quick-enquiry{grid-template-columns:1fr;gap:24px}.quick-panel{padding:22px}.quick-fields{grid-template-columns:1fr;gap:0}.quick-panel .button{width:100%;font-size:12px}.quick-panel>.text-link{font-size:12px}.quick-enquiry h2{margin-bottom:16px}}
</style>
