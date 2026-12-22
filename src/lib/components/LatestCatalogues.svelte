<script lang="ts">
 import type { Catalogue } from '$lib/catalogue-library';
 import { resolve } from '$app/paths';
 import CatalogueCard from './CatalogueCard.svelte';
 import Icon from './Icon.svelte';
 let { items, recentSince }: { items: Catalogue[]; recentSince: string } = $props();
</script>

<section class="section latest-catalogues" aria-labelledby="latest-catalogues-heading">
 <div class="container">
  <div class="catalogue-section-heading">
   <h2 id="latest-catalogues-heading">Explore Our Latest Product Catalogues</h2>
   <a class="button button-outline" href={resolve('/catalogues')}>View All Catalogues <Icon size={17}/></a>
  </div>
  {#if items.length}
   <div class="latest-catalogue-grid">
    {#each items as catalogue (catalogue.id)}<CatalogueCard {catalogue} {recentSince}/>{/each}
   </div>
  {:else}
   <p>Contact OfNeeds for a catalogue suited to your gifting brief.</p>
  {/if}
 </div>
</section>

<style>
 .latest-catalogues { background: #f5f8fd; }
 .latest-catalogue-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 18px; }
 h2 { max-width: 690px; }
 @media (max-width: 900px) { .latest-catalogue-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
 @media (max-width: 540px) {
  .latest-catalogues .catalogue-section-heading { align-items: flex-start; flex-direction: column; gap: 12px; }
  .latest-catalogue-grid { grid-template-columns: 1fr; }
 }
</style>
