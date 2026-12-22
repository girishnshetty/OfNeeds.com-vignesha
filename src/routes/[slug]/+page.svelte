<script lang="ts">
 import { resolve } from '$app/paths';
	import CatalogueSection from '$lib/components/CatalogueSection.svelte';
	import Seo from '$lib/components/Seo.svelte';
	import Faq from '$lib/components/Faq.svelte';
	import PageIntro from '$lib/components/PageIntro.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import ProductGrid from '$lib/components/ProductGrid.svelte';
	import Clients from '$lib/components/Clients.svelte';
	import Testimonials from '$lib/components/Testimonials.svelte';
	import Brands from '$lib/components/Brands.svelte';
	import WelcomeKits from '$lib/components/WelcomeKits.svelte';
	import { products, pageFor } from '$lib/data/catalog';
	import { site, whatsappUrl } from '$lib/data/site';
	import InsightsList from '$lib/components/InsightsList.svelte';
	import GiftingDirectory from '$lib/components/GiftingDirectory.svelte';
	import ProcurementGuide from '$lib/components/ProcurementGuide.svelte';
 import SolutionsTabs from '$lib/components/SolutionsTabs.svelte';
	import { collections } from '$lib/data/collections';
 import {articles} from '$lib/data/articles';
 import {apparelVisuals} from '$lib/data/visuals';
	import { productSelections } from '$lib/data/products';
	import ApparelExplorer from '$lib/components/ApparelExplorer.svelte';
	import CustomizationMethods from '$lib/components/CustomizationMethods.svelte';
	let { data } = $props();
	const landing = $derived(data.landing);
	const content = $derived(data.content);
	const collection = $derived(collections.find(c=>c.slug===data.slug));
	const buyingGuides = $derived(articles.filter(article=>article.published&&article.related.includes(data.slug)).slice(0,3));
	const relevantProducts = $derived(productSelections.filter(p=>collection ? collection.ids.includes(p.id) : landing?.productNames.includes(p.name) || (p.id==='t-shirts'&&landing?.productNames.includes('T-Shirts'))));
</script>

{#if landing}
	<Seo title={landing.title} description={landing.description} crumb={landing.h1} image={landing.photo} /><PageIntro
		title={landing.h1}
		description={landing.intro}
		eyebrow={landing.eyebrow}
		image={apparelVisuals[landing.slug]?.src||landing.image}
		imageAlt={apparelVisuals[landing.slug]?.alt||landing.imageAlt}
		photo={apparelVisuals[landing.slug]||landing.photo}
	/>
	{#if landing.slug === 'corporate-gifts'}<GiftingDirectory />{/if}
	{#if landing.slug === 'hr-procurement-gifting'}<ProcurementGuide /><SolutionsTabs/>{/if}
	{#if landing.slug === 'corporate-apparel'}<ApparelExplorer />{/if}
	{#if landing.slug === 'customized-corporate-gifts'}<CustomizationMethods />{/if}
	<section class="section section-muted landing-collection"><div class="container"><div class="section-heading"><div><p class="eyebrow">Explore the possibilities</p><h2>{relevantProducts.length ? 'Start with these selections.' : 'Let’s curate your options.'}</h2></div><a class="text-link" href={resolve(('/contact?collection='+encodeURIComponent(landing.h1)+'#quote') as `/${string}`)}>Discuss this collection <Icon size={16}/></a></div>
	{#if relevantProducts.length}<ProductGrid items={relevantProducts}/>{:else}<p>Share your preferred style, quantity and budget. Our team will discuss models, specifications and sourcing options for your brief.</p><a class="button button-outline" href={resolve('/catalogues')}>Explore the catalogue library <Icon size={16}/></a>{/if}
	{#if landing.slug==='corporate-apparel'}<div class="collection-child-links" aria-label="Apparel collections">{#each collections.filter(c=>c.group==='Apparel'&&c.slug!==landing.slug) as c (c.slug)}<a href={resolve(('/'+c.slug) as `/${string}`)}>{c.title}</a>{/each}</div>{/if}</div></section>
	<section class="section">
		<div class="container landing-details">
			<div class="prose">
				{#each landing.sections as section (section.title)}<section>
						<h2>{section.title}</h2>
						<p>{section.text}</p>
					</section>{/each}
			</div>
			<aside class="brief-card">
				<p class="eyebrow">For a useful quotation</p>
				<h2>Bring these details<br /> to your brief.</h2>
				<ul>
					{#each landing.checklist as item (item)}<li>
							<Icon name="check" size={18} />{item}
						</li>{/each}
				</ul>
				<a class="button" href={resolve("/contact#quote")}>Request Pricing <Icon size={18} /></a>
				<p><a class="text-link" href={whatsappUrl('Hi OfNeeds, please help with '+landing.h1+'. Quantity, budget, branding and delivery details to discuss.')} target="_blank" rel="external noopener noreferrer">Discuss {landing.h1.toLowerCase()} on WhatsApp ↗</a></p>
			</aside>
		</div>
	</section>
	{#if landing.slug === 'employee-welcome-kits-bangalore'}<WelcomeKits />{/if}
	<section class="section">
		<div class="container">
			<p class="eyebrow">Complete the requirement</p>
			<h2>Related Gifting Solutions</h2>
			<p><a class="text-link" href={resolve('/corporate-gifts#gifting-directory')}>Browse every gifting programme and product category <Icon size={16} /></a></p>
			<div class="related-grid">
				{#each landing.related as slug (slug)}{@const related = pageFor(slug)}{#if related}<a
							href={resolve(('/' + slug) as `/${string}`)}
							><h3>{related.h1}</h3>
							<Icon size={22} /></a
						>{/if}{/each}
			</div>
		</div>
	</section>
{#if buyingGuides.length}<section class="section section-muted"><div class="container prose"><h2>Buying guides</h2><ul>{#each buyingGuides as article (article.slug)}<li><a href={resolve("/insights/[slug]",{slug:article.slug})}>{article.title}</a></li>{/each}</ul></div></section>{/if}
<CatalogueSection selections={data.catalogueSelections} />
{#if data.seoProfile?.faqs}<Faq items={data.seoProfile.faqs} heading={landing.h1 + ' FAQs'} />{/if}
{:else if content}
	<Seo
		title={content.title}
		description={content.description}
		crumb={data.slug === 'about' ? 'About Us' : content.h1}
	/><PageIntro
		title={content.h1}
		description={content.description}
		eyebrow={data.slug === 'about' ? 'OfNeeds · Established in 2020' : 'OfNeeds'}
	/>
	{#if data.slug === 'about'}<section class="section">
			<div class="container landing-details">
				<div class="prose">
					<h2>A gifting partner for modern organizations</h2>
					<p>
						OfNeeds is a B2B corporate gifting company based in Bengaluru, established in 2020. We
						support corporate buyers with employee welcome kits, branded apparel, drinkware,
						stationery, bags, awards and customized merchandise.
					</p>
					<h2>From product selection to fulfilment</h2>
					<p>
						Our work brings product sourcing, customization, branding and packaging into one
						coordinated order. Share the occasion, budget and quantities; our team helps you
						consider a product mix and confirm the details for approval.
					</p>
					<h2>Built around your requirements</h2>
					<p>
						We work with HR, procurement, admin, People Operations, marketing teams and founders.
						Corporate orders can be planned for Bengaluru teams and delivery across India, with
						arrangements confirmed for your locations and dates.
					</p>
				</div>
				<aside class="brief-card">
					<p class="eyebrow">The OfNeeds approach</p>
					<h2>Useful products.<br /> Considered branding.</h2>
					<p>
						One partner for multiple gifting categories, with support through product selection,
						customization and order coordination.
					</p>
					<a class="button" href={resolve("/contact#quote")}>Talk to Our Team <Icon size={18} /></a>
				</aside>
			</div>
		</section>
	{:else if data.slug === 'clients'}<Clients /><Testimonials />
	{:else if data.slug === 'brands'}<Brands />
		<section class="section">
			<div class="container prose">
				<h2>Have a particular brand in mind?</h2>
				<p>
					Share the brand name, model, quantity and budget. Our team will confirm product
					availability and sourcing options for your enquiry.
				</p>
				<p>
					For a useful comparison, include any required features, packaging and delivery locations.
					Our team can then discuss the available sourcing options with your quotation.
				</p>
				<a class="button" href={resolve("/contact#quote")}>Discuss Branded Products <Icon size={18} /></a>
			</div>
		</section>
	{:else if data.slug === 'insights'}<InsightsList />
	{:else if data.slug === 'privacy-policy'}<section class="section">
			<div class="container prose">
				<h2>Your enquiry information</h2>
				<p>
					When you request a quotation, you may provide your name, company, work email, phone
					number, products, quantities, budget, delivery details and additional requirements. This
					information helps OfNeeds respond to your enquiry and discuss an order.
				</p>
				<h2>Enquiry channels</h2>
				<p>
					The existing enquiry form is hosted by Tally. Opening or submitting that form involves
					Tally’s service and privacy terms. The brief builder prepares information in your browser;
					choosing the WhatsApp link opens WhatsApp with your prepared requirement. A direct
     submission, when enabled, saves your brief in private server storage or sends it to the
     OfNeeds-configured lead service. A receipt appears only after storage or delivery succeeds.
				</p>
				<h2>Your saved product shortlist</h2><p>Product selections and approximate quantities are stored in session storage in your browser tab. They remain until you clear the shortlist or the browser ends the session. Contact details entered in the brief form are not saved to that browser storage. Preparing a WhatsApp message does not send it; you choose whether to open and send it.</p><h2>Website measurement</h2><p>Optional analytics, when configured by OfNeeds, loads only after you choose to allow it. You can change that choice using Analytics preferences in the footer. Measurement events do not include names, phone numbers, email addresses or enquiry text; page URLs sent by the website exclude query strings. Shortlists, comparison selections and recently viewed product IDs use browser-tab session storage. A logo selected for the visual preview stays in your browser and is released when cleared or when you leave the preview; it is not uploaded or included in your enquiry. Contact details are not saved to that storage.</p><h2>Questions about your information</h2>
				<p>
					Contact <a href={'mailto:' + site.email}>{site.email}</a> for questions about enquiry data or
					to request the complete applicable privacy policy. Avoid including passwords, payment information
					or unrelated sensitive details in an enquiry.
				</p>
			</div>
		</section>
	{:else if data.slug === 'terms-and-conditions'}<section class="section">
			<div class="container prose">
				<h2>Review your written quotation</h2>
				<p>
					Product availability, specifications, quantities, customization, packaging, taxes,
					delivery and the production schedule are confirmed for each order. Displayed package
					prices are existing package information; request a complete quotation for your
					requirement.
				</p>
				<h2>Confirm before production</h2>
				<p>
					Review logo artwork, recipient details, garment sizes and the delivery plan with our team
					before approval. Payment, cancellation, replacement and other applicable order terms must
					be confirmed in the written quotation or agreement.
				</p>
				<h2>Request the applicable terms</h2>
				<p>
					Contact <a href={'mailto:' + site.email}>{site.email}</a> for the complete terms applicable
					to your order before you accept it. This information page does not replace that written agreement.
				</p>
			</div>
		</section>{/if}
{/if}
{#if content && data.seoProfile?.faqs}<Faq items={data.seoProfile.faqs} heading={content.h1 + ' FAQs'}/>{/if}
<section class="closing-cta">
	<div class="container">
		<div>
			<p class="eyebrow">Let’s find the right fit</p>
			<h2>Tell us what you have in mind.</h2>
		</div>
		<a class="button" href={resolve("/contact#quote")}>Get Corporate Quote <Icon size={18} /></a>
	</div>
</section>
