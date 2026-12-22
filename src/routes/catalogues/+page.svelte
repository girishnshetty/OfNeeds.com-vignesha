<script lang="ts">
 import { resolve } from '$app/paths';
 import { page } from '$app/state';
 import { catalogueCategoryNames, catalogueDate, catalogueDescription, catalogueHeading, cataloguePath, findCatalogues, isNewCatalogue } from '$lib/catalogue-library';
 import { canonical } from '$lib/seo';
 import Seo from '$lib/components/Seo.svelte';
 import CatalogueCard from '$lib/components/CatalogueCard.svelte';
 import Faq from '$lib/components/Faq.svelte';
 import Icon from '$lib/components/Icon.svelte';
 import type { PageProps } from './$types';

 let { data }: PageProps = $props();
 let search = $derived(data.query);
 let category = $derived(page.url.searchParams.get('category') || '');
 let brand = $state('');
 let format = $state('');
 let availability = $state('');
 let year = $state('');
 let recent = $state(false);
 let sort = $state('featured');
 let visible = $state(12);

 const categories = $derived(catalogueCategoryNames.filter(category => data.items.some(item => (item.categories ?? [item.category]).includes(category))));
 const brands = $derived([...new Set(data.items.map(item => item.brand).filter(Boolean))].sort());
 const years = $derived([...new Set(data.items.map(item => item.year).filter((value): value is number => Boolean(value)))].sort((a,b) => b - a));
 const hasRecent = $derived(data.items.some(item => isNewCatalogue(item, data.recentSince)));
 const formats = $derived([...new Set(data.items.map(item => item.format))].sort());
 const filtered = $derived(findCatalogues(
  data.items.filter(item => (!availability || Boolean(item.download) === (availability === 'downloadable')) &&
   (!year || item.year === Number(year)) && (!recent || isNewCatalogue(item, data.recentSince))),
  search, category, brand, format, sort
 ));
 const published = $derived(data.items.filter(item => item.indexable && (item.preview || item.download)));
 const schema = $derived({
  '@type': 'ItemList',
  name: catalogueHeading,
  itemListElement: data.items.slice(0, 100).map((item, i) => ({
   '@type': 'ListItem', position: i + 1, name: item.title, url: canonical(cataloguePath(item.id))
  }))
 });
 function reset() {
  search = '';
  category = '';
  brand = '';
  format = '';
  availability = '';
  year = '';
  recent = false;
  sort = 'featured';
  visible = 12;
 }
</script>

<Seo title="Corporate Gifting & Apparel Catalogues in India | OfNeeds" description={catalogueDescription} crumb="Catalogues" extra={[schema]}/>
<section class="discovery-intro library-intro">
 <div class="container">
  <nav aria-label="Breadcrumb" class="breadcrumbs"><a href={resolve('/')}>Home</a><span aria-hidden="true">/</span><span>Catalogues</span></nav>
  <h1>{catalogueHeading}</h1>
  <p>{catalogueDescription}</p>
  <a class="button button-orange" href="#catalogue-library">Browse Catalogues <Icon size={17}/></a>
 </div>
</section>

<section class="section catalogue-library" id="catalogue-library" aria-labelledby="library-heading">
 <div class="container">
  <h2 id="library-heading">Find your collection</h2>
  {#if !data.items.length}
   <div class="library-state"><h3>No catalogues published yet</h3><p>Tell us what you need and we’ll help you find a suitable collection.</p><a class="button" href={resolve('/contact#detailed-quote')}>Request a Catalogue</a></div>
  {:else}
   {#if data.stale || data.syncUnavailable}<p class="library-notice" role="status">Recent catalogue changes may take longer to appear.</p>{/if}
   {#if data.lastSuccessfulSync}<p class="library-notice">Catalogue last synced <time datetime={data.lastSuccessfulSync}>{catalogueDate(data.lastSuccessfulSync)}</time>.</p>{/if}
   {#if data.source === 'archive'}<p class="library-notice">Browse the existing catalogue archive. Ask OfNeeds to confirm availability and the latest edition.</p>{/if}
   <div class="library-filters">
    <form class="library-search" role="search" aria-label="Find a catalogue" action={resolve('/catalogues')} method="get">
     <label for="library-search">Search catalogues<input id="library-search" name="q" type="search" maxlength="150" placeholder="Search by product, catalogue or brand" bind:value={search} oninput={() => { visible = 12; }}/></label>
     {#if category}<input type="hidden" name="category" value={category}/>{/if}
     <button class="text-button" type="submit">Search <Icon name="search" size={16}/></button>
    </form>
    <label for="library-category">Category<select id="library-category" bind:value={category} onchange={() => { visible = 12; }}><option value="">All Catalogues</option>{#if category && !categories.some(name => name === category)}<option value={category}>{category}</option>{/if}{#each categories as name (name)}<option value={name}>{name}</option>{/each}</select></label>
    {#if brands.length}<label for="library-brand">Brand<select id="library-brand" bind:value={brand} onchange={() => { visible = 12; }}><option value="">All brands</option>{#each brands as name (name)}<option value={name}>{name}</option>{/each}</select></label>{/if}
    {#if years.length}<label for="library-year">Year<select id="library-year" bind:value={year} onchange={() => { visible = 12; }}><option value="">All years</option>{#each years as value (value)}<option value={String(value)}>{value}</option>{/each}</select></label>{/if}
    <label for="library-sort">Sort by<select id="library-sort" bind:value={sort} onchange={() => { visible = 12; }}><option value="featured">Featured catalogues</option><option value="latest">Newest First</option><option value="updated">Recently Updated</option><option value="brand-asc">Brand A–Z</option><option value="brand-desc">Brand Z–A</option></select></label>
    {#if hasRecent}<label class="library-recent"><input type="checkbox" bind:checked={recent} onchange={() => { visible = 12; }}/> Recently added</label>{/if}
    {#if formats.length > 1}<label for="library-format">File format<select id="library-format" bind:value={format} onchange={() => { visible = 12; }}><option value="">All formats</option>{#each formats as name (name)}<option value={name}>{name}</option>{/each}</select></label>{/if}
    {#if data.source === 'archive'}<label for="library-availability">Availability<select id="library-availability" bind:value={availability} onchange={() => { visible = 12; }}><option value="">All records</option><option value="downloadable">Download available</option><option value="request">Request a copy</option></select></label>{/if}
   </div>
   <div class="library-results"><p role="status">{filtered.length} {filtered.length === 1 ? 'catalogue' : 'catalogues'}</p><button class="text-button" type="button" onclick={reset}>Clear All Filters</button></div>
   {#if filtered.length}
    <div class="library-grid">{#each filtered.slice(0, visible) as catalogue (catalogue.id)}<CatalogueCard {catalogue} recentSince={data.recentSince}/>{/each}</div>
    {#if visible < filtered.length}<div class="library-more"><button class="button button-outline" type="button" onclick={() => { visible += 12; }}>Show more catalogues</button></div>{/if}
   {:else}
    <div class="library-state"><h3>No matching catalogues</h3><p>Try a different product name, brand or category.</p><button class="button button-outline" type="button" onclick={reset}>Clear filters</button></div>
   {/if}
  {/if}
 </div>
</section>
{#if published.length}
 <section class="section" aria-labelledby="published-catalogues-heading">
  <div class="container prose">
   <h2 id="published-catalogues-heading">Published catalogue index</h2>
   <details>
    <summary>Browse all {published.length} published catalogues</summary>
    <ul>{#each published as catalogue (catalogue.id)}<li><a href={resolve(cataloguePath(catalogue.id))}>{catalogue.title}</a> <span>· {catalogue.category}</span></li>{/each}</ul>
   </details>
  </div>
 </section>
{/if}
{#if data.seoProfile?.faqs}<Faq items={data.seoProfile.faqs} heading="Corporate catalogue questions"/>{/if}

<style>
 .library-intro { padding-block: clamp(34px,6vw,80px); background: linear-gradient(115deg,#f8fbff,#e3effc); }
 .library-intro .breadcrumbs { margin: 0 0 20px; }
 .library-intro h1 { max-width: 780px; }
 .library-intro p { max-width: 640px; line-height: 1.65; }
 .library-intro .button { margin-top: 10px; }
 .catalogue-library { background: #f8fafd; scroll-margin-top: 16px; }
 .library-filters {
  display: grid;
  grid-template-columns: repeat(5,minmax(0,1fr));
  gap: 12px;
  padding: clamp(14px,3vw,24px);
  margin-top: 20px;
  background: white;
  border: 1px solid #dce6f3;
  border-radius: 14px;
 }
 .library-filters label { display: grid; gap: 6px; min-width: 0; font-size: 13px; font-weight: 700; color: var(--navy); }
 .library-filters .library-search { grid-column: span 2; display: flex; align-items: end; gap: 8px; }
 .library-search label { flex: 1; min-width: 0; }
 .library-search button { min-height: 44px; white-space: nowrap; }
 .library-filters input, .library-filters select { width: 100%; min-height: 46px; padding: 8px 10px; border: 1px solid #bacde4; border-radius: 7px; color: var(--navy); background: #fff; font: inherit; font-weight: 450; font-size: 16px; }
 .library-notice { margin: 12px 0; color: #465e7a; }
 .library-results { display: flex; justify-content: space-between; align-items: center; min-height: 55px; }
 .library-results p { margin: 0; font-weight: 700; }
 .library-results button { min-height: 44px; }
 .library-grid { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: 20px; }
 .library-filters .library-recent { display: flex; align-items: center; align-self: end; min-height: 46px; }
 .library-recent input { width: 18px; min-height: 18px; }
 .library-more { margin-top: 24px; text-align: center; }
 .library-state { background: white; padding: clamp(18px,4vw,36px); border: 1px solid #dce6f3; border-radius: 12px; margin-top: 20px; }
 @media (max-width: 1050px) { .library-grid { grid-template-columns: repeat(3,minmax(0,1fr)); } .library-filters { grid-template-columns: repeat(3,minmax(0,1fr)); } }
 @media (max-width: 700px) { .library-grid { grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; } .library-filters { grid-template-columns: repeat(2,minmax(0,1fr)); } }
 @media (max-width: 360px) { .library-grid { grid-template-columns: 1fr; } }
</style>
