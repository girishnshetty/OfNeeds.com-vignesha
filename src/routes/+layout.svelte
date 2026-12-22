<script lang="ts">
	import './layout.css';
	import './improvements.css';
	import './premium.css';
	import './experience.css';
	import './catalogue.css';
 import './enterprise.css';
	import QuoteDialog from '$lib/components/QuoteDialog.svelte';
 import ComparePanel from '$lib/components/ComparePanel.svelte';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { quote } from '$lib/quote';
	import { track } from '$lib/analytics';
	import favicon from '$lib/assets/favicon-adaptive.svg';
	import faviconPng from '$lib/assets/favicon-adaptive.png';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import WhatsApp from '$lib/components/WhatsApp.svelte';
	import MobileContactBar from '$lib/components/MobileContactBar.svelte';
	import AnalyticsSettings from '$lib/components/AnalyticsSettings.svelte';
	let { children, data } = $props();
	onMount(() => {
		quote.load();
		const listener = (event: MouseEvent) => {
			const anchor = (event.target as Element)?.closest?.('a');
			if (!anchor) return;
			const href = anchor.getAttribute('href') || '';
			if (href.startsWith('https://wa.me/')) track('WhatsApp Clicked');
			else if (href.startsWith('tel:')) track('Phone Clicked');
			else if (href.startsWith('mailto:')) track('Email Clicked');
			else if (anchor.dataset.catalogueId) track('Catalogue Downloaded', { catalogue_id: anchor.dataset.catalogueId });
			else if (anchor.dataset.cataloguePreview) track('Catalogue Previewed', { catalogue_id: anchor.dataset.cataloguePreview });
		};
		document.addEventListener('click', listener);
		return () => document.removeEventListener('click', listener);
	});
	afterNavigate(({ to }) => { if (to?.url.pathname === '/products') track('Category Viewed', { category_id: 'products' }); });
</script>

<svelte:head
	><link rel="icon" type="image/png" sizes="64x64" href={faviconPng} /><link rel="icon" type="image/svg+xml" sizes="any" href={favicon} /><link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon-white.png"/><link rel="preload" href="/fonts/inter-latin-variable.woff2" as="font" type="font/woff2" crossorigin="anonymous"/><link rel="preload" href="/fonts/manrope-latin-variable.woff2" as="font" type="font/woff2" crossorigin="anonymous"/>{#if data.googleVerification}<meta
			name="google-site-verification"
			content={data.googleVerification}
		/>{/if}{#if data.bingVerification}<meta name="msvalidate.01" content={data.bingVerification}/>{/if}<meta name="theme-color" content="#082348" /></svelte:head
>
<a class="skip-link" href="#main-content">Skip to content</a><Header />
<main id="main-content" tabindex="-1">{#key page.url.pathname}<div class="route-surface" class:home-surface={page.url.pathname === '/'}>{@render children()}</div>{/key}</main>
<Footer analyticsConfigured={Boolean(data.analyticsId||data.gtmId||data.adsId)} /><WhatsApp /><MobileContactBar /><QuoteDialog/><ComparePanel/><AnalyticsSettings id={data.analyticsId} gtmId={data.gtmId} adsId={data.adsId} adsLabel={data.adsLabel}/>
