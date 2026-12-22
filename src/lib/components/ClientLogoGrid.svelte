<script lang="ts">
 import clients from '$lib/data/client-logos.json';
</script>

<div class="client-logo-marquee">
 <div class="client-logo-track">
  {#each [false, true] as duplicate (duplicate)}
   <div class="client-logo-set" aria-hidden={duplicate ? 'true' : undefined}>
    {#each clients as logo (logo.id)}
     <div
      class="client-identity-frame"
      class:has-caption={!!logo.caption}
      class:antstack-logo={logo.id === 'antstack'}
      title={logo.name}
     >
      <picture>
       <img
        src={logo.src}
        srcset={logo.srcset}
        sizes={logo.width / logo.height < 1.4 ? '64px' : '140px'}
        width={logo.width}
        height={logo.height}
        alt={duplicate ? '' : logo.alt}
        loading="lazy"
        decoding="async"
       />
      </picture>
      {#if logo.caption}<span aria-hidden="true">{logo.caption}</span>{/if}
     </div>
    {/each}
   </div>
  {/each}
 </div>
</div>

<style>
 .client-logo-marquee {
  container-type: inline-size;
  overflow: clip;
 }
 .client-logo-track {
  display: flex;
  width: max-content;
  animation: scroll-client-logos 32s linear infinite;
 }
 .client-logo-set {
  display: flex;
  flex: none;
  gap: 12px;
  padding-inline-end: 12px;
 }
 .client-identity-frame {
  box-sizing: border-box;
  flex: 0 0 auto;
  width: max(146px, calc((100cqw - 72px) / 7));
  min-height: 108px;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border: 1px solid #e2e8f0;
  border-radius: 9px;
  background: #fff;
 }
 .client-identity-frame picture {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 64px;
 }
 .client-identity-frame img {
  display: block;
  width: auto;
  height: auto;
  max-width: min(100%, 140px);
  max-height: 64px;
  object-fit: contain;
  filter: none;
  opacity: 1;
 }
 .client-identity-frame.has-caption picture { height: 46px; }
 .client-identity-frame.has-caption img { max-height: 46px; }
 .client-identity-frame span {
  margin-top: 4px;
  font-family: Inter, sans-serif;
  font-size: 11px;
  line-height: 1.4;
  font-weight: 650;
  color: #142052;
 }
 .client-identity-frame.antstack-logo { padding-block: 10px; }
 .client-identity-frame.antstack-logo picture { height: 64px; }
 .client-identity-frame.antstack-logo img { max-height: 64px; }
 .client-identity-frame.antstack-logo span { font-size: 14px; line-height: 1.2; font-weight: 700; }

 @keyframes scroll-client-logos {
  to { transform: translateX(-50%); }
 }
 @media (max-width: 680px) {
  .client-identity-frame { width: clamp(142px, 43cqw, 176px); min-height: 100px; padding: 14px; }
  .client-identity-frame picture { height: 60px; }
  .client-identity-frame img { max-height: 60px; }
  .client-identity-frame.antstack-logo picture { height: 56px; }
  .client-identity-frame.antstack-logo img { max-height: 56px; }
 }
 @media (prefers-reduced-motion: reduce) {
  .client-logo-track { width: auto; animation: none; }
  .client-logo-set { width: 100%; flex-wrap: wrap; padding-inline-end: 0; }
  .client-logo-set[aria-hidden='true'] { display: none; }
  .client-identity-frame { flex: 1 0 135px; }
 }
</style>
