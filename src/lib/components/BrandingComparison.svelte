<script lang="ts">
 import {resolve} from '$app/paths';
 import {onDestroy} from 'svelte';
 import comparisons from '$lib/data/branding-comparisons.json';
 import BrandingMockup from './BrandingMockup.svelte';
 import QuoteTrigger from './QuoteTrigger.svelte';
 let kind=$state('shirt');
 let split=$state(45);
 let logoUrl=$state('');let logoError=$state('');let fileInput=$state<HTMLInputElement>();let selection=0;
 const selected=$derived(comparisons.find(item=>item.id===kind)??comparisons[0]);
 const isPolo=$derived(kind==='shirt');
 const plainLabel=$derived(isPolo?'Plain polo mockup':'Product photo');
 function clearLogo(){selection++;if(logoUrl)URL.revokeObjectURL(logoUrl);logoUrl='';logoError='';if(fileInput)fileInput.value='';}
 async function previewLogo(file?:File){
  clearLogo();if(!file)return;
  const current=selection;
  if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>2*1024*1024){logoError='Choose a PNG, JPG or WebP image no larger than 2 MB.';return;}
  try{const bitmap=await createImageBitmap(file);const oversized=bitmap.width>4096||bitmap.height>4096;bitmap.close();if(current!==selection)return;if(oversized){logoError='Use a logo image no wider or taller than 4,096 pixels.';return;}logoUrl=URL.createObjectURL(file);}
  catch{if(current===selection)logoError='This image could not be opened. Try another logo file.';}
 }
 onDestroy(clearLogo);
</script>

<section class="section branding-comparison" id="branding-preview">
 <div class="container comparison-layout">
  <div>
   <p class="eyebrow">Your product. Your identity.</p>
   <h2>See Your Brand<br/>Come to Life.</h2>
   <p>{isPolo?'See how your team’s polo can carry your brand. Move the slider to reveal OfNeeds branding on the model’s left chest.':'Real products, with a personal touch. Move the slider to compare a catalogue product photo with its OfNeeds-branded mockup.'}</p>
   <div class="filter-chips comparison-tabs" role="group" aria-label="Branding preview products">
    {#each comparisons as option (option.id)}
     <button type="button" aria-pressed={kind===option.id} onclick={()=>{if(kind!==option.id)clearLogo();kind=option.id;split=45;}}>{option.label}</button>
    {/each}
   </div>
   {#if isPolo}<details class="local-logo-controls"><summary>Preview your own logo</summary><label for="polo-logo-file">Logo file (PNG, JPG or WebP, up to 2 MB)</label><input id="polo-logo-file" type="file" accept="image/png,image/jpeg,image/webp" bind:this={fileInput} onchange={event=>void previewLogo(event.currentTarget.files?.[0])} aria-describedby="logo-privacy"/><p id="logo-privacy" class="fineprint">Your file stays in this browser. A transparent PNG gives the cleanest preview.</p>{#if logoError}<p role="alert">{logoError}</p>{/if}{#if logoUrl}<button class="text-button" type="button" onclick={clearLogo}>Remove my logo</button>{/if}</details>{/if}
   <QuoteTrigger label="Discuss Your Branding"/>
   <a class="text-link" href={resolve('/customized-corporate-gifts')}>Explore customization methods →</a>
   <p class="fineprint">{isPolo?'Illustrative model and polo styling mockup. Final fabric, colour, artwork and placement are confirmed before production.':'Based on catalogue product photos. Branding is a digital mockup; final artwork and placement are confirmed before production.'}</p>
  </div>
  <div class="comparison-panel">
   <div class="comparison-stage">
   {#if logoUrl&&isPolo}<div class="comparison-layer custom-polo-layer"><div class="custom-polo-art"><BrandingMockup {kind}/><img class="custom-polo-mark" src={logoUrl} alt="Your logo on the model’s left chest"/></div></div><span class="comparison-label comparison-after">Your logo · placement preview</span>
   {:else}
    <div class="comparison-layer comparison-plain"><BrandingMockup {kind}/></div>
    <div class="comparison-layer comparison-branded" style:clip-path={'inset(0 0 0 '+split+'%)'}><BrandingMockup {kind} branded/></div>
    <span class="comparison-label comparison-before">{plainLabel}</span>
    <span class="comparison-label comparison-after">OfNeeds mockup</span>
    <span class="comparison-divider" style:left={split+'%'} aria-hidden="true"><span>‹ ›</span></span>
    <input type="range" min="0" max="100" step="1" bind:value={split} aria-label="Compare product photo and branded mockup" aria-valuetext={split+' percent '+plainLabel.toLowerCase()+', '+(100-split)+' percent branded mockup'}/>
   {/if}
   </div>
   <div class="comparison-caption" aria-live="polite">
    <strong>{selected.label} · branding preview</strong>
    <span>{logoUrl?'Digital preview for placement only':'Drag, touch or use arrow keys'}</span>
   </div>
   {#if !logoUrl}<div class="comparison-view-controls" role="group" aria-label="View full product image">
    <button type="button" aria-pressed={split===100} onclick={()=>split=100}>{isPolo?'View plain polo':'View product photo'}</button>
    <button type="button" aria-pressed={split===0} onclick={()=>split=0}>View branded mockup</button>
   </div>{/if}
  </div>
 </div>
</section>
