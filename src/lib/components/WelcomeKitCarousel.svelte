<script lang="ts">
 import {onMount} from 'svelte';
 import {resolve} from '$app/paths';
 import {productSelections} from '$lib/data/products';
 import media from '$lib/data/kit-carousel-media.json';
 import Icon from './Icon.svelte';
 const kits=productSelections.filter(kit=>kit.kind==='package'&&kit.id in media).map(kit=>({...kit,inclusions:kit.inclusions??[],photo:media[kit.id as keyof typeof media]}));
 let active=$state(0);
 let running=$state(false);
 let mounted=$state(false);
 let hovering=$state(false);
 let focused=$state(false);
 let hidden=$state(false);
 const current=$derived(kits[active]);
 onMount(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  running=!motion.matches;hidden=document.hidden;mounted=true;
  const onMotion=()=>{if(motion.matches)running=false;};
  const onVisibility=()=>hidden=document.hidden;
  motion.addEventListener('change',onMotion);document.addEventListener('visibilitychange',onVisibility);
  return()=>{motion.removeEventListener('change',onMotion);document.removeEventListener('visibilitychange',onVisibility);};
 });
 $effect(()=>{
  if(mounted&&running&&!hovering&&!focused&&!hidden&&kits.length>1){
   const timer=setInterval(()=>active=(active+1)%kits.length,5000);
   return()=>clearInterval(timer);
  }
 });
 function move(index:number){active=(index+kits.length)%kits.length;}
</script>

{#if current}
 <div class="kit-carousel" role="region" aria-label="Compare welcome-kit packages" aria-roledescription="carousel" data-active-kit={current.id} data-carousel-playing={running} onmouseenter={()=>hovering=true} onmouseleave={()=>hovering=false} onfocusin={()=>focused=true} onfocusout={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))focused=false;}}>
  <figure class="kit-package-figure">
   <div class="kit-viewport" id="welcome-kit-viewport">
    <div class="kit-image-track" style:transform={'translateX(-'+active*100+'%)'}>
     {#each kits as kit,index (kit.id)}
      <div class="kit-image-slide" role="group" aria-roledescription="slide" aria-label={(index+1)+' of '+kits.length+': '+kit.name} aria-hidden={index!==active}>
       <picture><source type="image/avif" srcset={kit.photo.avifSrcset} sizes="(max-width:800px) 90vw, 43vw"/><img src={kit.photo.src} srcset={kit.photo.srcset} sizes="(max-width:800px) 90vw, 43vw" width={kit.photo.width} height={kit.photo.height} alt={kit.photo.alt} loading="lazy" decoding="async"/></picture>
      </div>
     {/each}
    </div>
   </div>
   <figcaption>
    <div class="kit-caption-top"><div aria-live={running?'off':'polite'}><strong>{current.name}</strong><p>{current.inclusions.join(' · ')}</p></div><a href={resolve(current.href as `/${string}`)}>View package <Icon size={15}/></a></div>
    <div class="kit-carousel-toolbar"><span>{active+1} / {kits.length} <span class="rotation-note">· Changes every 5 seconds</span></span><div class="kit-carousel-controls"><button type="button" aria-label="Previous welcome kit" onclick={()=>move(active-1)}><span class="previous-icon"><Icon size={16}/></span></button><button type="button" aria-label={running?'Pause welcome-kit slideshow':'Play welcome-kit slideshow'} aria-pressed={!running} onclick={()=>running=!running}><Icon name={running?'pause':'play'} size={16}/></button><button type="button" aria-label="Next welcome kit" onclick={()=>move(active+1)}><Icon size={16}/></button></div></div>
   </figcaption>
  </figure>
  <div class="kit-package-options" aria-label="Choose a package to preview">
   {#each kits as kit,index (kit.id)}
    <button type="button" aria-pressed={active===index} aria-controls="welcome-kit-viewport" onclick={()=>move(index)}><span>{kit.name}</span><strong>₹{kit.price?.toLocaleString('en-IN')}<small> / kit</small><Icon size={16}/></strong></button>
   {/each}
  </div>
 </div>
{/if}

<style>
 .kit-carousel{min-width:0;margin-top:26px}
 .kit-package-figure{margin:0!important;overflow:hidden;background:#fff;border:1px solid #ffffff30;border-radius:14px}
 .kit-viewport{aspect-ratio:3/2;overflow:hidden;background:#edf3f9}
 .kit-image-track{display:flex;height:100%;transition:transform .65s cubic-bezier(.22,.68,.3,1)}
 .kit-image-slide{flex:0 0 100%;min-width:0;height:100%}
 .kit-image-slide picture{display:block;width:100%;height:100%}
 .kit-image-slide img{display:block;width:100%;height:100%;object-fit:cover;padding:0;border-radius:0}
 .kit-package-figure figcaption{padding:17px 19px;color:#0b1f3f;background:#fff}
 .kit-caption-top{display:flex;align-items:flex-start;justify-content:space-between;gap:15px}
 .kit-caption-top strong{display:block;font-size:13px;font-weight:750}
 .kit-caption-top p{margin:7px 0 0;font-size:10px;line-height:1.7;color:#52647d}
 .kit-caption-top a{display:flex;align-items:center;gap:5px;flex-shrink:0;font-size:10px;font-weight:650;color:#1749a1;min-height:28px}
 .kit-carousel-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:13px;padding-top:11px;border-top:1px solid #e4ebf3;font-size:10px;color:#52647d}
 .kit-carousel-controls{display:flex;gap:6px}
 .kit-carousel-controls button{display:grid;place-items:center;width:32px;height:32px;border:1px solid #cfdaea;background:#f5f8fc;color:#1749a1;border-radius:6px;cursor:pointer}
 .previous-icon{display:flex;transform:rotate(180deg)}
 .kit-package-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:16px}
 .kit-package-options button{text-align:left;padding:17px;border:1px solid #ffffff35;border-radius:10px;background:#ffffff06;color:#fff;cursor:pointer}
 .kit-package-options button[aria-pressed=true]{background:#fff4e4;border-color:#ff9800;color:#0b1f3f;box-shadow:inset 0 0 0 1px #ff9800}
 .kit-package-options button>span{display:block;font-size:10px;line-height:1.6}
 .kit-package-options strong{display:flex;align-items:center;margin-top:10px;font-size:23px;line-height:1.3}
 .kit-package-options small{font-size:10px;font-weight:400;margin-left:4px}
 .kit-package-options strong :global(svg){margin-left:auto}
 .kit-carousel button:focus-visible,.kit-carousel a:focus-visible{outline:3px solid #f59e0b;outline-offset:3px}
 @media(max-width:680px){.kit-caption-top{gap:8px}.kit-caption-top strong{font-size:12px}.kit-caption-top p{font-size:9px}.kit-caption-top a{font-size:9px}.kit-package-options button{padding:14px 12px}.kit-package-options strong{font-size:21px}.kit-package-figure figcaption{padding:14px}.rotation-note{font-size:9px}}
 @media(prefers-reduced-motion:reduce){.kit-image-track{transition:none}}
</style>
