<script lang="ts">
 import { resolve } from '$app/paths';
 import type { Catalogue } from '$lib/catalogue-library';
 import CatalogueCover from './CatalogueCover.svelte';
 let { selections }: { selections: { group: string; catalogue: Catalogue }[] } = $props();
</script>
{#if selections.length}
<section class="section section-muted">
 <div class="container">
  <div class="section-heading"><div><p class="eyebrow">A closer look at the range</p><h2>Explore the Catalogues</h2></div><a class="text-link" href={resolve("/catalogues")}>View all catalogues →</a></div>
  <div class="catalogue-selections">
   {#each selections as { group, catalogue } (group)}
    <a class="catalogue-selection" href={resolve(('/catalogues?category=' + encodeURIComponent(group)) as `/${string}`)}>
     <div class="collection-cover"><CatalogueCover {catalogue}/></div>
     <h3>{group}</h3><span>Browse the collection →</span>
    </a>
   {/each}
  </div>
 </div>
</section>
{/if}
<style>
 .catalogue-selections{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:24px}
 .catalogue-selection{display:block;background:white;border:1px solid var(--line);border-radius:8px;overflow:hidden;padding-bottom:22px}
 .collection-cover{height:260px}
 h3{margin:20px 22px 8px;font-size:19px}span{display:block;margin:0 22px;color:var(--blue);font-size:13px}
</style>
