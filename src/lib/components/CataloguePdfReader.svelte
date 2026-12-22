<script lang="ts">
 import { onMount } from 'svelte';
 import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
 import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
 import CataloguePdfThumbnail from './CataloguePdfThumbnail.svelte';

 let { catalogueId, url, title, download }: { catalogueId: string; url: string; title: string; download: string | null } = $props();
 let reader = $state<HTMLElement>();
 let paper = $state<HTMLDivElement>();
 let canvas = $state<HTMLCanvasElement>();
 let pdf = $state.raw<PDFDocumentProxy | null>(null);
 let pageNumber = $state(1);
 let zoom = $state(1);
 let width = $state(0);
 let busy = $state(true);
 let errorMessage = $state('');
 let query = $state('');
 let matchingPages = $state<number[]>([]);
 let searchMessage = $state('');
 let searching = $state(false);
 let searchVersion = 0;
 let fullscreen = $state(false);
 let fullscreenAvailable = $state(false);
 const total = $derived(pdf?.numPages ?? 0);
 const thumbnailStart = $derived(Math.max(1, Math.min(pageNumber - 3, total - 6)));
 const thumbnails = $derived(Array.from({ length: Math.min(7, total) }, (_, i) => thumbnailStart + i));

 onMount(() => {
  let active = true;
  let loading: PDFDocumentLoadingTask | undefined;
  fullscreenAvailable = Boolean(document.fullscreenEnabled && reader?.requestFullscreen);
  const updateFullscreen = () => { fullscreen = document.fullscreenElement === reader; };
  document.addEventListener('fullscreenchange', updateFullscreen);
  void import('pdfjs-dist').then(async pdfjs => {
   if (!active) return;
   pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;
   loading = pdfjs.getDocument({
    url,
    rangeChunkSize: 512 * 1024,
    disableAutoFetch: true,
    disableStream: true,
    enableXfa: false,
    useSystemFonts: true,
    useWasm: false
   });
   const document = await loading.promise;
   if (active) pdf = document;
  }).catch(() => {
   if (active) { errorMessage = 'The PDF could not open in the reader. Open it in a new tab or use the download link.'; busy = false; }
  });
  return () => {
   active = false;
   searchVersion++;
   void loading?.destroy().catch(() => {});
   document.removeEventListener('fullscreenchange', updateFullscreen);
  };
 });

 $effect(() => {
  const target = paper;
  if (!target) return;
  const measure = () => { width = target.clientWidth; };
  measure();
  let frame = 0;
  const observer = new ResizeObserver(() => {
   cancelAnimationFrame(frame);
   frame = requestAnimationFrame(measure);
  });
  observer.observe(target);
  return () => {
   observer.disconnect();
   cancelAnimationFrame(frame);
  };
 });

 $effect(() => {
  const target = canvas;
  const document = pdf;
  const page = pageNumber;
  const magnification = zoom;
  const availableWidth = width;
  if (!target || !document || availableWidth < 40) return;
  let active = true;
  let task: RenderTask | undefined;
  busy = true;
  errorMessage = '';
  void document.getPage(page).then(async source => {
   if (!active) return;
   const original = source.getViewport({ scale: 1 });
   const viewport = source.getViewport({ scale: Math.min(900, availableWidth - 24) / original.width * magnification });
   const ratio = Math.min(window.devicePixelRatio || 1, 2, 4096 / Math.max(viewport.width, viewport.height));
   target.width = Math.ceil(viewport.width * ratio);
   target.height = Math.ceil(viewport.height * ratio);
   target.style.width = viewport.width + 'px';
   target.style.height = viewport.height + 'px';
   task = source.render({ canvas: target, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
   await task.promise;
   if (active) busy = false;
  }).catch(() => {
   if (active) { errorMessage = 'This page could not render. You can still open the original PDF.'; busy = false; }
  });
  return () => { active = false; task?.cancel(); };
 });

 function changePage(next: number) {
  if (next >= 1 && next <= total) pageNumber = next;
 }

 function searchText(value: string) {
  return value.normalize('NFKC').toLocaleLowerCase('en-IN').replace(/\s+/g, ' ').trim();
 }

 function resetSearch() {
  searchVersion++;
  matchingPages = [];
  searchMessage = '';
  searching = false;
 }

 async function findInPdf(event: SubmitEvent) {
  event.preventDefault();
  const document = pdf;
  const phrase = searchText(query);
  resetSearch();
  if (!document || !phrase) return;
  const version = searchVersion;
  const matches: number[] = [];
  let hasText = false;
  searching = true;
  searchMessage = 'Searching PDF text…';
  try {
   for (let number = 1; number <= document.numPages; number++) {
    const page = await document.getPage(number);
    if (version !== searchVersion) return;
    const content = await page.getTextContent();
    if (version !== searchVersion) return;
    const text = searchText(content.items.map(item => 'str' in item ? item.str : '').join(' '));
    hasText ||= Boolean(text);
    if (text.includes(phrase)) matches.push(number);
   }
   matchingPages = matches;
   if (matches.length) {
    changePage(matches[0]);
    searchMessage = 'Found on ' + matches.length + (matches.length === 1 ? ' page.' : ' pages.');
   } else {
    searchMessage = hasText ? 'No matching pages.' : 'This PDF has no searchable text. You can still browse the pages.';
   }
  } catch {
   if (version === searchVersion) searchMessage = 'Search could not finish. You can still browse the pages.';
  } finally {
   if (version === searchVersion) searching = false;
  }
 }

 function jumpToMatch(direction: -1 | 1) {
  const candidates = direction === 1 ? matchingPages : matchingPages.toReversed();
  changePage(candidates.find(number => direction === 1 ? number > pageNumber : number < pageNumber) ?? candidates[0]);
 }

 async function toggleFullscreen() {
  try {
   if (document.fullscreenElement === reader) await document.exitFullscreen();
   else await reader?.requestFullscreen();
  } catch { fullscreenAvailable = false; }
 }
</script>

<section class="pdf-reader" bind:this={reader} aria-label="PDF catalogue reader">
 <div class="reader-toolbar">
  {#if pdf}
   <button type="button" onclick={() => changePage(pageNumber - 1)} disabled={pageNumber === 1}>Previous</button>
   <label>Page <input type="number" min="1" max={total} value={pageNumber} aria-label="PDF page number" onchange={event => { changePage(Number(event.currentTarget.value)); event.currentTarget.value = String(pageNumber); }}/></label>
   <span>of {total}</span>
   <button type="button" onclick={() => changePage(pageNumber + 1)} disabled={pageNumber === total}>Next</button>
   <button type="button" aria-label="Zoom out" onclick={() => { zoom = Math.max(.75, zoom - .25); }} disabled={zoom <= .75}>−</button>
   <span>{Math.round(zoom * 100)}%</span>
   <button type="button" aria-label="Zoom in" onclick={() => { zoom = Math.min(2.5, zoom + .25); }} disabled={zoom >= 2.5}>+</button>
  {/if}
  {#if fullscreenAvailable}<button type="button" onclick={toggleFullscreen}>{fullscreen ? 'Exit full screen' : 'Full screen'}</button>{/if}
  <a href={url} target="_blank" rel="noopener noreferrer">Open PDF in new tab</a>
  {#if download}<a href={download} data-catalogue-id={catalogueId} target="_blank" rel="noopener noreferrer">Download PDF</a>{/if}
 </div>
 {#if pdf}
  <form class="reader-search" role="search" aria-label="Search this PDF" onsubmit={findInPdf}>
   <label>Find in this PDF <input type="search" maxlength="150" bind:value={query} oninput={resetSearch}/></label>
   <button type="submit" disabled={!query.trim() || searching}>Find</button>
   {#if searching}<button type="button" onclick={resetSearch}>Cancel search</button>{/if}
   {#if matchingPages.length > 1}
    <button type="button" onclick={() => jumpToMatch(-1)}>Previous match</button>
    <button type="button" onclick={() => jumpToMatch(1)}>Next match</button>
   {/if}
   <p class="reader-search-result" role="status">{searchMessage}</p>
  </form>
 {/if}
 {#if errorMessage}<p class="reader-message" role="status">{errorMessage}</p>{:else if busy}<p class="reader-message" role="status">{pdf ? 'Loading page…' : 'Loading PDF…'}</p>{/if}
 <div class="reader-paper" bind:this={paper} aria-busy={busy}>
  {#if pdf}<canvas bind:this={canvas} aria-label={title + ', page ' + pageNumber}></canvas>{/if}
 </div>
 {#if pdf}
  <nav class="reader-thumbnails" aria-label="PDF page thumbnails">
   {#each thumbnails as number (number)}
    <CataloguePdfThumbnail {pdf} {number} current={number === pageNumber} onselect={() => changePage(number)}/>
   {/each}
  </nav>
 {/if}
</section>

<style>
 .pdf-reader { overflow: auto; background: #eaf1f9; border: 1px solid #c9d8e9; border-radius: 12px; }
 .pdf-reader:fullscreen { width: 100%; height: 100%; border: 0; border-radius: 0; }
 .reader-toolbar { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; padding: 10px; background: #0b2446; color: white; font-size: 13px; }
 .reader-toolbar input, .reader-toolbar button, .reader-toolbar a { min-height: 42px; padding: 7px 10px; border: 1px solid #bfcee4; border-radius: 7px; background: white; color: #102e54; }
 .reader-toolbar a { display: inline-flex; align-items: center; }
 .reader-toolbar input { width: 64px; margin-left: 2px; font-size: 16px; }
 .reader-toolbar button:disabled { opacity: .57; }
 .reader-search { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 10px; background: #f5f9fe; color: #102e54; font-size: 13px; }
 .reader-search label { display: flex; flex: 1 1 210px; flex-wrap: wrap; align-items: center; gap: 6px; }
 .reader-search input, .reader-search button { min-height: 42px; padding: 7px 10px; border: 1px solid #bfcee4; border-radius: 7px; background: white; color: inherit; }
 .reader-search input { min-width: 0; flex: 1 1 120px; font-size: 16px; }
 .reader-search button:disabled { opacity: .57; }
 .reader-search-result { margin: 0; }
 .reader-search-result:empty { display: none; }
 .reader-paper { overflow: auto; scrollbar-gutter: stable; max-height: 72dvh; padding: 12px; }
 .reader-paper canvas { display: block; max-width: none; margin: 0 auto; background: white; }
 .reader-message { margin: 0; padding: 12px; }
 .reader-thumbnails { display: flex; gap: 8px; overflow-x: auto; padding: 10px; background: #f5f9fe; }
</style>
