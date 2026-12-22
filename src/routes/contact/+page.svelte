<script lang="ts">
 import {resolve} from '$app/paths';
 import Seo from '$lib/components/Seo.svelte';
 import QuoteForm from '$lib/components/QuoteForm.svelte';
 import QuickEnquiry from '$lib/components/QuickEnquiry.svelte';
 import Icon from '$lib/components/Icon.svelte';
 import {site,contactNumbers,whatsappUrl} from '$lib/data/site';
 let {data,form}=$props();
</script>
<Seo title="Contact OfNeeds | Get a Corporate Gifting Quote" description="Request an OfNeeds corporate gifting quote. Share your company, products, quantities, customization, budget and delivery requirements with our team." crumb="Contact"/>
<section class="quote-page-banner" id="quote"><div class="container"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href={resolve('/')}>Home</a><span aria-hidden="true">/</span><span aria-current="page">Request a Quote</span></nav><div><p class="eyebrow">Your next great gift starts here</p><h1>Request a Quote</h1><p>Tell us what your business needs. Share your products, quantities and branding requirements, and we’ll help you find the right fit.</p><div class="quote-page-contact"><a href={'tel:'+site.phoneLink}><Icon name="phone" size={16}/>{site.phone}</a><a href={whatsappUrl()} target="_blank" rel="external noopener noreferrer"><Icon name="chat" size={16}/>Talk on WhatsApp</a><a href={'mailto:'+site.email}><Icon name="mail" size={16}/>{site.email}</a></div></div></div></section>
<section class="request-quote-page" id="detailed-quote"><QuoteForm enabled={data.quoteEnabled} initial={form} defaultMode="brief" heading="Tell Us About Your Requirement."/></section>
<section class="quote-page-quick-help"><div class="container"><details><summary>Prefer a short WhatsApp enquiry?</summary><QuickEnquiry/></details></div></section>
<section class="section" aria-labelledby="sales-contact-heading">
 <div class="container prose">
  <h2 id="sales-contact-heading">OfNeeds sales team in Bengaluru</h2>
  <p>{data.localBusiness?.street ? data.localBusiness.street + ', ' + site.location + ' ' + data.localBusiness.postCode : site.location}. Delivery is planned for each destination across India.</p>
  {#if data.localBusiness?.hours.length}<p>Office hours {data.localBusiness.hours.join(', ')}</p>{/if}
  <p>{#each contactNumbers as phone (phone.href)}<a href={'tel:' + phone.href}>{phone.display}</a> · {/each}<a href={'mailto:' + site.email}>{site.email}</a></p>
  {#if data.localBusiness?.directionsUrl}<a class="text-link" href={data.localBusiness.directionsUrl} target="_blank" rel="noopener noreferrer">Get directions on Google Maps</a>{/if}
  {#if data.localBusiness?.profileUrl}<a class="text-link" href={data.localBusiness.profileUrl} target="_blank" rel="noopener noreferrer">OfNeeds on Google</a>{/if}
 </div>
</section>
