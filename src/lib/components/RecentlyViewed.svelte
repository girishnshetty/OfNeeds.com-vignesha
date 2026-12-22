<script lang="ts">
 import { recentProducts } from '$lib/recent-products';
 import { productFor } from '$lib/data/products';
 import type { Product } from '$lib/data/product-types';
 import ProductGrid from './ProductGrid.svelte';
 let {currentId}:{currentId:string}=$props();
 const items=$derived($recentProducts.filter(id=>id!==currentId).map(productFor).filter((p):p is Product=>Boolean(p)).slice(0,4));
</script>
{#if items.length}<section class="section recently-viewed"><div class="container"><div class="section-heading"><div><p class="eyebrow">Pick up where you left off</p><h2>Recently explored.</h2></div><p>Product selections you viewed in this browser tab.</p></div><ProductGrid {items}/></div></section>{/if}
