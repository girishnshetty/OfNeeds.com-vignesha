<script lang="ts">
 import type { Catalogue } from '$lib/catalogue-library';
 let { catalogue }: { catalogue: Catalogue } = $props();
 let failedCover = $state<string | null>(null);
</script>

<div class="library-cover">
 {#if catalogue.cover && failedCover !== catalogue.cover}
  <img src={catalogue.cover} alt={catalogue.title + ' cover'} width="360" height="480" loading="lazy" decoding="async" onerror={() => { failedCover = catalogue.cover; }}/>
 {:else}
  <div class="library-cover-fallback" aria-hidden="true">
   <span>{catalogue.brand || 'OfNeeds'}</span>
   <strong>{catalogue.title}</strong>
   <small>{catalogue.format}</small>
  </div>
 {/if}
</div>

<style>
 .library-cover {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  background: #f6f9fc;
  overflow: hidden;
 }
 img {
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  padding: 14px;
 }
 .library-cover-fallback {
  display: grid;
  align-content: center;
  gap: 9px;
  width: min(78%, 260px);
  min-height: 66%;
  padding: 18px;
  border-left: 4px solid #f58220;
  border-radius: 2px 9px 9px 2px;
  background: #0b2347;
  color: #fff;
  box-shadow: 0 9px 19px #0a234525;
 }
 .library-cover-fallback span, small { color: #c4dafa; font-size: .72rem; }
 .library-cover-fallback strong { overflow-wrap: anywhere; font-size: clamp(.93rem, 2.5vw, 1.2rem); line-height: 1.27; }
</style>
