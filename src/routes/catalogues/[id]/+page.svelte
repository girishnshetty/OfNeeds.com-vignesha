<script lang="ts">
 import { resolve } from '$app/paths';
 import CatalogueCover from '$lib/components/CatalogueCover.svelte';
 import Icon from '$lib/components/Icon.svelte';
 import Seo from '$lib/components/Seo.svelte';
 import { catalogueDate, catalogueDrivePreview, catalogueEnquiry, cataloguePath, catalogueQuotePath, productCategoryFor } from '$lib/catalogue-library';
 import { site, whatsappUrl } from '$lib/data/site';
 import { canonical } from '$lib/seo';
 import { track } from '$lib/analytics';
 import type { PageProps } from './$types';

 let { data }: PageProps = $props();
 const catalogue = $derived(data.catalogue);
 let readerOpen = $state(false);
 let readerDialog = $state<HTMLDialogElement>();
 const localPreview = $derived(catalogue.preview?.startsWith('/') ? catalogue.preview : null);
 const drivePreview = $derived(catalogueDrivePreview(catalogue.preview));
 const quotePath = $derived(resolve(catalogueQuotePath(catalogue.title, catalogue.id)));
 const trail = $derived([
  { name: 'Home', path: '/' }, { name: 'Catalogues', path: '/catalogues' },
  { name: catalogue.title, path: cataloguePath(catalogue.id) }
 ]);
 const seoTitle = $derived(`${catalogue.title} | ${catalogue.brand || catalogue.category} Catalogues | OfNeeds`);
 const schema = $derived({
  '@type': 'DigitalDocument',
  '@id': canonical(cataloguePath(catalogue.id)) + '#catalogue',
  mainEntityOfPage: { '@id': canonical(cataloguePath(catalogue.id)) + '#webpage' },
  url: canonical(cataloguePath(catalogue.id)),
  name: catalogue.title,
  description: catalogue.description,
  genre: catalogue.category,
  ...(catalogue.modified ? { dateModified: catalogue.modified } : {}),
  ...(catalogue.created ? { datePublished: catalogue.created } : {}),
  ...(catalogue.preview?.startsWith('/') ? { encodingFormat: 'application/pdf' } : {})
 });
 const whatsapp = $derived(whatsappUrl(catalogueEnquiry(catalogue, site.origin)));
 function openPreview(event: MouseEvent) {
  track('Catalogue Previewed', { catalogue_id: catalogue.id });
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !readerDialog?.showModal) return;
  event.preventDefault();
  readerDialog.showModal();
  readerOpen = true;
 }
</script>

<Seo title={seoTitle} description={data.seoDescription} {trail} noindex={!catalogue.indexable} extra={[schema]}/>
<section class="section catalogue-detail">
 <div class="container">
  <nav class="breadcrumbs" aria-label="Breadcrumb">
   <a href={resolve('/')}>Home</a><span aria-hidden="true">/</span><a href={resolve('/catalogues')}>Catalogues</a><span aria-hidden="true">/</span><span aria-current="page">{catalogue.title}</span>
  </nav>
  <div class="catalogue-detail-grid">
   <div class="catalogue-detail-cover"><CatalogueCover {catalogue}/></div>
   <div>
    <p class="eyebrow">{catalogue.category}{catalogue.brand ? ' · ' + catalogue.brand : ''}</p>
    <h1>{catalogue.title}</h1>
    <p class="catalogue-description">{catalogue.description}</p>
    <p class="fineprint">If the catalogue shows MRP, ask OfNeeds for your actual corporate price. Your written quotation confirms the product, quantity, branding and delivery.</p>
    <dl class="catalogue-specifications">
     <div><dt>Format</dt><dd>{catalogue.format}</dd></div>
     {#if catalogue.year}<div><dt>Year</dt><dd>{catalogue.year}</dd></div>{/if}
     {#if catalogue.edition}<div><dt>Edition</dt><dd>{catalogue.edition}</dd></div>{/if}
     {#if catalogue.size}<div><dt>File size</dt><dd>{catalogue.size}</dd></div>{/if}
     {#if catalogue.modified}<div><dt>Last updated</dt><dd><time datetime={catalogue.modified}>{catalogueDate(catalogue.modified)}</time></dd></div>{/if}
    </dl>
    <div class="catalogue-detail-actions">
     <a class="button button-orange" href={quotePath} onclick={() => track('Quote Started', { catalogue_id: catalogue.id })}>Request a Quote <Icon size={16}/></a>
     {#if catalogue.preview && (localPreview || drivePreview)}
      <a class="button" href={catalogue.preview} aria-haspopup="dialog" onclick={openPreview}>Read Catalogue <Icon size={15}/></a>
     {:else if catalogue.preview}
      <a class="button" href={catalogue.preview} data-catalogue-preview={catalogue.id}>Open Catalogue <Icon size={15}/></a>
     {/if}
     {#if catalogue.download}
      <a class="button button-outline" href={catalogue.download} data-catalogue-id={catalogue.id} target="_blank" rel="noopener noreferrer">Download {catalogue.format}</a>
     {/if}
    </div>
    <div class="catalogue-detail-links">
     <a class="text-link" href={whatsapp} target="_blank" rel="noopener noreferrer">Ask on WhatsApp <Icon name="chat" size={16}/></a>
     {#each catalogue.categories ?? [catalogue.category] as category (category)}
      <a class="text-link" href={resolve(productCategoryFor(category) as `/${string}`)}>{category} <Icon size={15}/></a>
     {/each}
    </div>
    {#if !catalogue.preview && !catalogue.download}<p class="fineprint">Request a copy from OfNeeds and include the product or page you need.</p>{/if}
   </div>
  </div>
  <dialog class="catalogue-reader-slot" aria-labelledby="reader-title" bind:this={readerDialog} onclose={() => { readerOpen = false; }}>
   <div class="reader-heading"><h2 id="reader-title">{catalogue.title}</h2><button type="button" class="button button-small" onclick={() => readerDialog?.close()}>Close</button></div>
   {#if readerOpen && localPreview}
    {#if catalogue.sourcePreview}
     <div class="reader-fallback">
      <a class="text-link" href={catalogue.sourcePreview}>Open in Google Drive <Icon size={15}/></a>
      <a class="text-link" href={quotePath}>Request a copy <Icon size={15}/></a>
     </div>
    {/if}
    {#key catalogue.id}
     {#await import('$lib/components/CataloguePdfReader.svelte')}
      <p role="status">Loading the PDF reader…</p>
     {:then reader}
      <reader.default catalogueId={catalogue.id} url={localPreview} title={catalogue.title} download={catalogue.download}/>
     {:catch}
      <p>The PDF reader is unavailable. <a class="text-link" href={localPreview}>Open the catalogue PDF</a> or <a href={quotePath}>request a copy</a>.</p>
     {/await}
    {/key}
   {:else if readerOpen && drivePreview && catalogue.preview}
    <div class="reader-fallback">
     <p>If the preview fails to load or asks for access, you can open the source in Drive or request a copy.</p>
     <a class="text-link" href={catalogue.preview}>Open in Google Drive <Icon size={15}/></a>
     <a class="text-link" href={quotePath}>Request a copy <Icon size={15}/></a>
    </div>
    <iframe class="drive-preview" src={drivePreview} title={catalogue.title + ' Google Drive preview'} allowfullscreen></iframe>
   {/if}
  </dialog>
  {#if catalogue.copies?.length}
   <details class="catalogue-copies"><summary>Compare available source copies</summary>
    <ul>{#each catalogue.copies as copy (copy.preview)}<li><span>{copy.title}</span><a href={copy.preview} target="_blank" rel="noopener noreferrer">Open source</a><a href={copy.download} target="_blank" rel="noopener noreferrer">Download {copy.size || 'file'}</a></li>{/each}</ul>
   </details>
  {/if}
  {#if data.previous || data.next}
   <nav class="catalogue-detail-neighbours" aria-label="Browse catalogues">
    {#if data.previous}<a class="text-link" href={resolve(cataloguePath(data.previous.id))}>← {data.previous.title}</a>{/if}
    {#if data.next}<a class="text-link" href={resolve(cataloguePath(data.next.id))}>{data.next.title} <Icon size={15}/></a>{/if}
   </nav>
  {/if}
 </div>
</section>

<style>
 .catalogue-reader-slot { width: min(1100px, calc(100% - 24px)); max-height: calc(100dvh - 24px); margin: auto; padding: 0 12px 12px; border: 1px solid #c9d8e9; border-radius: 14px; color: #102e54; background: white; overflow: auto; }
 .catalogue-reader-slot::backdrop { background: #071c3abb; }
 .reader-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-block: 10px; }
 .reader-heading h2 { margin: 0; font-size: clamp(16px, 3vw, 23px); overflow-wrap: anywhere; }
 .reader-fallback { display: flex; flex-wrap: wrap; align-items: center; column-gap: 18px; margin: 0 0 10px; }
 .reader-fallback p { flex-basis: 100%; font-size: 14px; margin: 0; }
 .reader-fallback .text-link { min-height: 44px; }
 .drive-preview { display: block; width: 100%; height: min(72dvh, 760px); border: 1px solid #dbe7f5; border-radius: 8px; background: #f5f9fe; }
 .catalogue-detail { background: #f8fafd; padding-block: clamp(25px,5vw,60px); }
 .breadcrumbs { margin: 0 0 22px; flex-wrap: wrap; }
 .catalogue-detail-grid { display: grid; grid-template-columns: minmax(0,.85fr) minmax(0,1.15fr); gap: clamp(22px,5vw,68px); align-items: center; }
 .catalogue-detail-cover { height: clamp(240px,35vw,480px); border: 1px solid #dbe7f5; border-radius: 16px; overflow: hidden; }
 h1 { overflow-wrap: anywhere; margin: 8px 0 12px; font-size: clamp(29px,4vw,56px); }
 .catalogue-description { line-height: 1.65; max-width: 670px; }
 .catalogue-specifications { display: flex; flex-wrap: wrap; gap: 10px 26px; margin: 18px 0 24px; }
 .catalogue-specifications dt { font-size: 12px; color: #48617e; }
 .catalogue-specifications dd { font-weight: 700; margin: 4px 0 0; }
 .catalogue-detail-actions, .catalogue-detail-links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; }
 .catalogue-detail-links { margin-top: 12px; }
 .catalogue-detail-links a { min-height: 44px; }
 .catalogue-copies { margin-top: 25px; }
 .catalogue-copies { background: white; border: 1px solid #dce6f3; border-radius: 10px; padding: 15px; }
 .catalogue-copies li > * { margin-inline-end: 14px; }
 .catalogue-copies a { color: var(--blue); text-decoration: underline; }
 .catalogue-detail-neighbours { display: flex; flex-wrap: wrap; gap: 10px 24px; margin-top: 24px; }
 .catalogue-detail-neighbours a { min-height: 44px; }
 @media (max-width: 720px) { .catalogue-detail-grid { grid-template-columns: 1fr; } }
</style>
