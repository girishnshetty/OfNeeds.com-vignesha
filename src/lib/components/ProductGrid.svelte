<script lang="ts">
	import type { Product } from '$lib/data/catalog';
	import ProductCard from './ProductCard.svelte';
	let { items }: { items: Product[] } = $props();
</script>

<div class="selection-grid">{#each items as product (product.id)}<ProductCard {product} />{/each}</div>
<p class="image-note">
	OfNeeds branding is shown as a mockup. Exact models, specifications and final artwork are confirmed in your quotation.
</p>
