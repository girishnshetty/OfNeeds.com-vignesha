<script lang="ts">
 import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
 let { pdf, number, current, onselect }: {
  pdf: PDFDocumentProxy;
  number: number;
  current: boolean;
  onselect: () => void;
 } = $props();
 let canvas = $state<HTMLCanvasElement>();
 let failed = $state(false);

 $effect(() => {
  const target = canvas;
  const pageNumber = number;
  const document = pdf;
  if (!target) return;
  let alive = true;
  let task: RenderTask | undefined;
  void document.getPage(pageNumber).then(page => {
   if (!alive) return;
   const original = page.getViewport({ scale: 1 });
   const viewport = page.getViewport({ scale: Math.min(84 / original.width, 100 / original.height) });
   target.width = Math.ceil(viewport.width);
   target.height = Math.ceil(viewport.height);
   task = page.render({ canvas: target, viewport });
   return task.promise;
  }).catch(() => { if (alive) failed = true; });
  return () => { alive = false; task?.cancel(); };
 });
</script>

<button type="button" aria-label={'Go to page ' + number} aria-current={current ? 'page' : undefined} onclick={onselect}>
 <span class="thumbnail-icon" aria-hidden="true">{#if failed}PDF{:else}<canvas bind:this={canvas}></canvas>{/if}</span>
 <span>{number}</span>
</button>

<style>
 button { display: grid; place-items: center; flex: none; gap: 4px; min-width: 65px; padding: 5px; border: 1px solid #c4d3e5; background: white; border-radius: 7px; color: #092746; cursor: pointer; }
 button[aria-current='page'] { border: 2px solid #1763ad; background: #eef6ff; }
 .thumbnail-icon { display: grid; place-items: center; width: 54px; height: 62px; font-size: .7rem; }
 canvas { display: block; max-width: 100%; max-height: 62px; object-fit: contain; }
</style>
