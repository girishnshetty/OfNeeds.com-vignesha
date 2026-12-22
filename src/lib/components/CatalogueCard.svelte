<script lang="ts">
 import { resolve } from '$app/paths';
 import { catalogueDate, catalogueEnquiry, cataloguePath, catalogueQuotePath, isNewCatalogue, type Catalogue } from '$lib/catalogue-library';
 import { site, whatsappUrl } from '$lib/data/site';
 import CatalogueCover from './CatalogueCover.svelte';
 import Icon from './Icon.svelte';
 let { catalogue, recentSince }: { catalogue: Catalogue; recentSince: string } = $props();
 const href = $derived(resolve(cataloguePath(catalogue.id)));
 const whatsapp = $derived(whatsappUrl(catalogueEnquiry(catalogue, site.origin)));
</script>

<article class="library-card">
 <a class="library-card-cover" href={href} aria-label={'View catalogue ' + catalogue.title}>
  <CatalogueCover {catalogue}/>
  {#if isNewCatalogue(catalogue, recentSince)}<span class="new-catalogue">New</span>
  {:else if catalogue.modified && catalogue.created && catalogue.modified > catalogue.created && catalogue.modified >= recentSince}<span class="new-catalogue">Updated</span>{/if}
 </a>
 <div class="library-card-body">
  <p class="library-category">{catalogue.brand ? catalogue.brand + ' · ' : ''}{catalogue.category}</p>
  <h3><a href={href}>{catalogue.title}</a></h3>
  <p class="library-file-meta">{catalogue.format}{catalogue.year ? ' · ' + catalogue.year : ''}{catalogue.size ? ' · ' + catalogue.size : ''}{catalogue.modified ? ' · ' + catalogueDate(catalogue.modified) : ''}</p>
  <div class="library-card-actions">
   <a class="button button-small" href={href}>{catalogue.preview || catalogue.download ? 'View Catalogue' : 'Catalogue Details'} <Icon size={14}/></a>
   {#if catalogue.download}
    <a class="text-link" href={catalogue.download} data-catalogue-id={catalogue.id} target="_blank" rel="noopener noreferrer">
     Download {catalogue.format}
    </a>
   {/if}
  </div>
  <div class="library-card-contact">
   <a class="text-link" href={resolve(catalogueQuotePath(catalogue.title, catalogue.id))}>Request a Quote</a>
   <a class="text-link" href={whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp <Icon name="chat" size={15}/></a>
  </div>
 </div>
</article>

<style>
 .library-card {
  min-width: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: white;
  border: 1px solid #dce6f3;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 3px 12px #09264d0a;
  transition: box-shadow .18s, transform .18s;
 }
 .library-card-cover { position: relative; display: block; height: clamp(168px, 20vw, 230px); }
 .library-card-cover:focus-visible { outline-offset: -4px; }
 .library-card-body { display: flex; flex: 1; flex-direction: column; padding: clamp(16px, 2vw, 24px); }
 .library-category { font-size: .75rem; font-weight: 750; color: #184f84; margin: 0 0 7px; overflow-wrap: anywhere; }
 .library-card h3 { font-size: clamp(1rem, 1.9vw, 1.22rem); margin: 0 0 9px; line-height: 1.28; overflow-wrap: anywhere; }
 .library-file-meta { font-size: .78rem; color: #4c627b; margin: 0 0 14px; }
 .new-catalogue { position: absolute; top: 12px; left: 12px; border-radius: 6px; padding: 5px 9px; background: #ffdbb3; color: #612f02; font-size: .69rem; font-weight: 750; }
 .library-card-actions, .library-card-contact { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 14px; }
 .library-card-actions { margin-top: auto; }
 .library-card-contact { margin-top: 8px; padding-top: 6px; border-top: 1px solid #e7edf5; }
 .library-card .text-link, .library-card .button { min-height: 44px; }
 @media (max-width: 570px) {
  .library-card-cover { height: 145px; }
  .library-card-body { padding: 12px; }
  .library-card .button { padding-inline: 8px; }
 }
 @media (hover:hover) and (prefers-reduced-motion:no-preference) {
  .library-card:hover { transform: translateY(-3px); box-shadow: 0 11px 28px #09264d18; }
 }
</style>
