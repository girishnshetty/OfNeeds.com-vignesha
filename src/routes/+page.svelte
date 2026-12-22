<script lang="ts">
 import {resolve} from '$app/paths';
 import Seo from '$lib/components/Seo.svelte';
 import CatalogueHero from '$lib/components/CatalogueHero.svelte';
 import GiftPlanner from '$lib/components/GiftPlanner.svelte';
 import BuyingPaths from '$lib/components/BuyingPaths.svelte';
 import ProductShelf from '$lib/components/ProductShelf.svelte';
 import LatestCatalogues from '$lib/components/LatestCatalogues.svelte';
 import type { PageProps } from './$types';
 let { data }: PageProps = $props();
 import CaseStudies from '$lib/components/CaseStudies.svelte';
 import ShopCategories from '$lib/components/ShopCategories.svelte';
 import BrandingComparison from '$lib/components/BrandingComparison.svelte';
 import KitBuilder from '$lib/components/KitBuilder.svelte';
 import Testimonials from '$lib/components/Testimonials.svelte';
 import Faq from '$lib/components/Faq.svelte';
 import QuoteTrigger from '$lib/components/QuoteTrigger.svelte';
 import Icon from '$lib/components/Icon.svelte';
 import {homeTitle,homeDescription,faqs,benefits,steps,whatsappUrl} from '$lib/data/site';
 import GiftingOccasions from '$lib/components/GiftingOccasions.svelte';

 import {brands} from '$lib/data/editorial';
 import ClientLogoGrid from '$lib/components/ClientLogoGrid.svelte';
 import {faqSchema} from '$lib/seo';
 const verifiedBrands=brands.filter(brand=>brand.verified);
</script>
<Seo title={homeTitle} description={homeDescription} extra={[faqSchema(faqs)]}/>
<CatalogueHero/>
<section class="section catalogue-clients enterprise-proof" id="clients"><div class="container"><div class="catalogue-section-heading"><div><p class="eyebrow">Relationships we value</p><h2>Trusted by Teams Across Industries</h2></div><a class="text-link" href={resolve('/clients')}>Meet our clients <Icon size={17}/></a></div><ClientLogoGrid/></div></section>
<ShopCategories/>
<BuyingPaths/>
<GiftPlanner/>
<section class="section supplier-showcase" id="premium-brands"><div class="container">{#if verifiedBrands.length}<div class="catalogue-section-heading"><div><p class="eyebrow">The brands. The possibilities.</p><h2>Premium Apparel Brands</h2></div><a class="text-link" href={resolve('/brands')}>Explore all brands →</a></div><div class="verified-supplier-grid">{#each verifiedBrands as brand (brand.slug)}<a class:brand-logo-dark={brand.logoDark} title={brand.name} href={resolve((brand.products.length?'/brands/'+brand.slug:'/contact?brand='+encodeURIComponent(brand.name)+'#detailed-quote') as `/${string}`)}>{#if brand.logo}<img src={brand.logo} alt={brand.name+' logo'} width="160" height="70" loading="lazy"/>{:else}<span>{brand.name}</span>{/if}</a>{/each}</div><p class="enterprise-brand-note">Apparel brands we deal with. Specific models, customization and availability are confirmed on enquiry. Brand names do not imply an authorized dealership.</p>{:else}<div class="brand-sourcing-callout"><div><p class="eyebrow">A preferred brand in mind?</p><h2>Premium apparel.<br/>Chosen around your brief.</h2></div><p>Have a preferred apparel brand? Share the name, model and quantity. Browse our catalogue references, then confirm sourcing and customization options with our team.</p><a class="button button-outline" href={resolve('/brands')}>Explore brand references <Icon size={16}/></a></div>{/if}</div></section>
<ProductShelf initialCount={4}/>
<LatestCatalogues items={data.latestCatalogues} recentSince={data.recentSince}/>
<GiftingOccasions/>
<KitBuilder/>
<BrandingComparison/>
<section class="section catalogue-why"><div class="container"><div class="catalogue-section-heading"><div><p class="eyebrow">Considered products. Personal assistance.</p><h2>Why Choose OfNeeds?</h2></div><p>One team to help bring your products, branding and delivery requirements together.</p></div><div class="catalogue-why-grid">{#each [benefits[1],benefits[2],benefits[6],benefits[7],benefits[3],benefits[5]] as benefit (benefit.title)}<article><span><Icon name={benefit.icon} size={24}/></span><h3>{benefit.title}</h3><p>{benefit.text}</p></article>{/each}</div></div></section>
<section class="section enterprise-process" id="how-it-works"><div class="container"><div class="catalogue-section-heading"><div><p class="eyebrow">From brief to delivery</p><h2>A clear process. At every step.</h2></div><a class="text-link" href={resolve('/contact#detailed-quote')}>Start your gifting brief <Icon size={16}/></a></div><ol>{#each steps as step,index (step.title)}<li><span>0{index+1}</span><h3>{step.title}</h3><p>{step.text}</p></li>{/each}</ol></div></section>
<CaseStudies preview/>
<Testimonials excludeStoryQuotes limit={2}/>
<Faq/>
<section class="section homepage-brief" id="contact" aria-labelledby="home-brief-heading"><div class="container homepage-brief-layout"><div><p class="eyebrow">From idea to quotation</p><h2 id="home-brief-heading">Let’s make your next gift count.</h2><p>Share your company, products, quantities and delivery needs. Our team can help confirm the right selection, branding and pricing.</p></div><div class="homepage-brief-actions"><QuoteTrigger label="Request a Quote"/><a class="button button-outline" href={whatsappUrl()} target="_blank" rel="external noopener noreferrer">Ask on WhatsApp <Icon name="chat" size={17}/></a></div></div></section>

<style>
 /* Keep the homepage content in the document while deferring layout and paint below the opening sections. */
 :global(.home-surface > section:not(.catalogue-hero)) {
  content-visibility: auto;
  contain-intrinsic-block-size: auto var(--home-section-height, 580px);
 }
 :global(.home-surface > .catalogue-clients) { --home-section-height: 255px; }
 :global(.home-surface > :is(.shop-categories, .catalogue-occasions, .catalogue-shelf, .kit-builder-section)) {
  --home-section-height: 900px;
 }
 :global(.home-surface > .latest-catalogues) { --home-section-height: 1040px; }
 :global(.home-surface > :is(.branding-comparison, .faq-section)) { --home-section-height: 740px; }
 :global(.home-surface > .homepage-brief) { --home-section-height: 130px; }
 @media (max-width: 900px) {
  :global(.home-surface > .catalogue-shelf) { --home-section-height: 1430px; }
  :global(.home-surface > .latest-catalogues) { --home-section-height: 1280px; }
 }
 @media (max-width: 600px) {
  :global(.home-surface > :is(.catalogue-occasions, .gift-planner)) { --home-section-height: 1250px; }
  :global(.home-surface > .catalogue-shelf) { --home-section-height: 1370px; }
  :global(.home-surface > .kit-builder-section) { --home-section-height: 1550px; }
  :global(.home-surface > .latest-catalogues) { --home-section-height: 2580px; }
  :global(.home-surface > :is(.branding-comparison, .faq-section)) { --home-section-height: 980px; }
  :global(.home-surface > .homepage-brief) { --home-section-height: 320px; }
 }
</style>
