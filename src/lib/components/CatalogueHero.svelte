<script lang="ts">
 import {onMount} from 'svelte';
 import {resolve} from '$app/paths';
 import heroCutouts from '$lib/data/hero-cutout-media.json';
 import modelImage from '$lib/data/hero-model-media.json';
 import QuoteTrigger from './QuoteTrigger.svelte';
 import Icon from './Icon.svelte';
 import { homeHeadline } from '$lib/data/site';
 const cutoutSizes = '(max-width: 680px) calc(95vw - 38px), 550px';
 const slides=[
  {id:'gifting',eyebrow:'One Partner. Every Corporate Gifting Need.',description:'Source employee welcome kits, branded apparel, gift hampers and promotional products with logo customization and packaging. OfNeeds helps Bengaluru teams plan bulk orders across India.',href:'/corporate-gifts',label:'Explore Corporate Gifts',note:'Apparel · Welcome kits · Custom merchandise · Executive gifts'},
  {id:'apparel',eyebrow:'Your team. Your shared identity.',description:'Bring your team together with thoughtful apparel, considered details and a look that feels like your brand.',href:'/corporate-apparel',label:'Explore Corporate Apparel',note:'Polo T-shirts · Jackets · Uniforms · Caps'},
  {id:'kits',eyebrow:'A thoughtful beginning, made personal.',description:'Welcome your newest team members with useful essentials, your brand identity and a personal touch.',href:'/employee-welcome-kits-bangalore',label:'Explore Welcome Kits',note:'Apparel · Notebooks · Bottles · Branded packaging'}
 ];
 let active=$state(0);let hovering=$state(false);let focused=$state(false);let reduced=$state(true);let mounted=$state(false);let hidden=$state(false);let touchX=0;let touchY=0;
 const current=$derived(slides[active]);
 onMount(()=>{
  const query=matchMedia('(prefers-reduced-motion: reduce)');
  reduced=query.matches;hidden=document.hidden;mounted=true;
  const change=()=>{reduced=query.matches;};
  const visibility=()=>hidden=document.hidden;
  query.addEventListener('change',change);document.addEventListener('visibilitychange',visibility);
  return()=>{query.removeEventListener('change',change);document.removeEventListener('visibilitychange',visibility);};
 });
 $effect(() => {
  if (!mounted || reduced || hovering || focused || hidden) return;
  const next = (active + 1) % slides.length;
  const timer = setTimeout(() => { active = next; }, 3000);
  return () => clearTimeout(timer);
 });
 function move(index:number){active=(index+slides.length)%slides.length;}
</script>
<svelte:head>
 <link rel="preload" as="image" type="image/avif" imagesrcset={heroCutouts.executive.avifSrcset} imagesizes={cutoutSizes} fetchpriority="high"/>
</svelte:head>
<section class={'catalogue-hero hero-'+current.id} aria-label="Corporate apparel and gifting collections" aria-roledescription="carousel" onpointerenter={event=>{if(event.pointerType==='mouse')hovering=true;}} onpointerleave={()=>hovering=false} onfocusin={()=>focused=true} onfocusout={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))focused=false;}} ontouchstart={event=>{touchX=event.changedTouches[0].clientX;touchY=event.changedTouches[0].clientY;}} ontouchend={event=>{const dx=event.changedTouches[0].clientX-touchX;const dy=event.changedTouches[0].clientY-touchY;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy))move(active+(dx<0?1:-1));}}>
 <div class="container banner-layout"><div class="banner-copy"><p class="eyebrow">{current.eyebrow}</p><h1>{homeHeadline}</h1><p class="banner-description" aria-live={reduced?'polite':'off'}>{current.description}</p><div class="banner-actions"><a class="button button-orange" href={resolve(current.href as `/${string}`)}>{current.label}<Icon size={17}/></a><QuoteTrigger label={active===0?'Get a Corporate Quote':'Request a Quote'} styleClass="button button-outline"/></div>{#if active===0}<a class="text-link hero-planner-link" href="#gift-finder">Plan a gift by occasion & budget <Icon size={16}/></a>{:else}<p class="banner-note"><Icon name="check" size={15}/>{current.note}</p>{/if}</div>
 <div class="banner-art" aria-label={current.note}>
 {#if active===1}<div class="banner-model-art"><picture><source type="image/avif" srcset={modelImage.avifSrcset} sizes="(max-width:680px) 90vw, 550px"/><img src={modelImage.src} srcset={modelImage.srcset} sizes="(max-width:680px) 90vw, 550px" width={modelImage.width} height={modelImage.height} alt={modelImage.alt} decoding="async"/></picture><span class="banner-art-tag"><Icon name="pen" size={17}/>Apparel styling preview</span></div>
 {:else}{@const photo=active===0?heroCutouts.executive:heroCutouts.welcome}<div class="banner-photo-art"><picture><source type="image/avif" srcset={photo.avifSrcset} sizes={cutoutSizes}/><img src={photo.src} srcset={photo.srcset} sizes={cutoutSizes} width={photo.width} height={photo.height} alt={photo.alt} fetchpriority={active === 0 ? 'high' : 'auto'}/></picture><span class="banner-art-tag"><Icon name="box" size={17}/>{active===0?'Made to be remembered.':'A warm welcome, beautifully packed.'}</span></div>{/if}
 </div></div>
 <div class="container banner-controls">
  <div class="banner-dots" aria-label="Choose a collection banner">
   {#each slides as slide,index (slide.id)}
    <button type="button" aria-current={active===index?'true':undefined} onclick={()=>move(index)}><span>0{index+1}</span>{slide.id==='kits'?'Welcome kits':slide.id==='gifting'?'Corporate gifting':'Corporate apparel'}</button>
   {/each}
  </div>
 </div>
</section>
