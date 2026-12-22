<script lang="ts">
 import { resolve } from '$app/paths';
 import {openQuote} from '$lib/quote-dialog';
	import { site, contactNumbers } from '$lib/data/site';
	let {analyticsConfigured=false}:{analyticsConfigured?:boolean}=$props();
	const columns = [
		{
			name: 'Company',
			links: [
				['Buyer Workspace', '/workspace'],
				['How It Works', '/#how-it-works'],
				['Gift Cards', '/gift-cards'],
				['Corporate Apparel', '/corporate-apparel'],
				['Explore Products', '/products'],
				['Gifting Planner', '/#gift-finder'],
				['About Us', '/about'],
				['Clients', '/clients'],
				['Brands', '/brands'],
				['Contact', '/contact']
			]
		},
		{
			name: 'Corporate Gifts',
			links: [
				['All Gifting Solutions', '/corporate-gifts#gifting-directory'],
				['Welcome Kits', '/employee-welcome-kits-bangalore'],
				['Apparel', '/corporate-apparel'],
				['Drinkware', '/corporate-drinkware'],
				['Awards', '/corporate-trophies'],
				['Bags', '/corporate-backpacks']
			]
		},
		{
			name: 'Resources',
			links: [
				['FAQ', '/#faq'],
				['Insights', '/insights'],
				['Catalogues', '/catalogues'],
				['Privacy Policy', '/privacy-policy'],
				['Terms & Conditions', '/terms-and-conditions']
			]
		}
	];
</script>

<footer class="site-footer">
	<div class="container footer-invitation"><div><p>A thoughtful gesture starts here.</p><h2>Let’s make it<br />feel like your brand.</h2></div><a class="button button-orange" href={resolve('/contact#quote')}>Get a Customized Quote <span aria-hidden="true">↗</span></a></div>
	<div class="container footer-grid">
		<div class="footer-brand">
			<a class="footer-logo" href={resolve("/")} aria-label="OfNeeds home">
				<picture><source type="image/webp" srcset="/ofneeds-navbar-badge-256.webp"/>
				<img
					src={site.navbarLogo}
					alt="OfNeeds — Brand it. Gift it. Own it."
					width="1254"
					height="1254"
					loading="lazy"
					decoding="async"
				/>
				</picture>
			</a>
			<p>Thoughtful corporate gifting.<br />Built around your brand.</p>
		</div>
		{#each columns as column (column.name)}<div>
				<h2>{column.name}</h2>
				<ul>
					{#each column.links as [label, href] (href)}<li><a href={resolve((href) as `/${string}`)}>{label}</a></li>{/each}
				</ul>
			</div>{/each}
		<div>
			<h2>Let’s talk gifting</h2>
			<a href={'mailto:' + site.email}>{site.email}</a>
			{#each contactNumbers as phone (phone.href)}
				<a href={'tel:' + phone.href}>{phone.display}</a>
			{/each}
			<button class="footer-quick-enquiry" type="button" onclick={()=>openQuote()}>Quick WhatsApp enquiry →</button><p>{site.location}</p>
			<p>Established in {site.founded}</p>
		</div>
	</div>
	<div class="container footer-bottom">
		<p>© {new Date().getFullYear()} OfNeeds. All rights reserved.</p>
		{#if analyticsConfigured}<button class="consent-settings" type="button" onclick={()=>window.dispatchEvent(new Event('ofneeds:analytics-settings'))}>Analytics preferences</button>{/if}
		<a href={resolve("/corporate-gifting-bangalore")}>Bengaluru based. India wide.</a>
	</div>
</footer>

<style>
	.site-footer {
		content-visibility: auto;
		contain-intrinsic-block-size: auto 530px;
	}
	@media (max-width: 640px) {
		.site-footer { contain-intrinsic-block-size: auto 940px; }
	}
</style>
