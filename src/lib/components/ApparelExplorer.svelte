<script lang="ts">
 import { resolve } from '$app/paths';
 import { collections } from '$lib/data/collections';
 import { brands } from '$lib/data/editorial';
 import {apparelVisuals} from '$lib/data/visuals';
 import Icon from './Icon.svelte';
 let {compact=false}:{compact?:boolean}=$props();
 let category=$state('all');let brand=$state('');
 const supplied=brands.filter(b=>b.verified&&b.products.some(p=>/shirt|apparel|jacket|hoodie|uniform|cap/i.test(p)));
 const options=[{id:'all',label:'All apparel'},{id:'polo',label:'Polos & T-shirts'},{id:'shirts',label:'Shirts & uniforms'},{id:'layers',label:'Jackets & hoodies'},{id:'caps',label:'Caps'}];
 const garments=collections.filter(c=>c.group==='Apparel'&&c.slug!=='corporate-apparel');
 const shown=$derived(garments.filter(c=>category==='all'||(category==='polo'&&/tshirts/.test(c.slug))||(category==='shirts'&&/shirts$|uniforms/.test(c.slug)&&!c.slug.includes('tshirts'))||(category==='layers'&&/jackets|hoodies/.test(c.slug))||(category==='caps'&&c.slug.includes('caps'))));
 const isLayer=(slug:string)=>/jackets|hoodies/.test(slug);

</script>
<section class="section apparel-studio" class:compact id="apparel"><div class="container"><div class="experience-heading heading-split"><div><p class="eyebrow">Corporate apparel</p><h2>Dress Your Team.<br/><span>Elevate Your Brand.</span></h2></div><p>From a shared team identity to a thoughtful finishing touch. Explore the garment, then make the details yours.</p></div><div class="apparel-filter-bar"><div class="filter-chips" role="group" aria-label="Apparel categories">{#each options as option (option.id)}<button type="button" aria-pressed={category===option.id} onclick={()=>{category=option.id;brand='';}}>{option.label}</button>{/each}</div>{#if supplied.length}<label class="verified-brand-filter">Supplied brand<select bind:value={brand}><option value="">All verified brands</option>{#each supplied as b (b.slug)}<option value={b.slug}>{b.name}</option>{/each}</select></label>{/if}</div>
 {#if brand}{@const record=supplied.find(b=>b.slug===brand)}{#if record}<div class="apparel-brand-result"><h3>{record.name}</h3><p>{record.description}</p><a class="button" href={resolve(('/brands/'+record.slug) as `/${string}`)}>Explore brand details <Icon size={17}/></a></div>{/if}{:else}<div class="apparel-studio-grid">{#each (compact?shown.slice(0,4):shown) as garment (garment.slug)}{@const image=apparelVisuals[garment.slug]}<a href={resolve(('/'+garment.slug) as `/${string}`)}><div class="garment-image"><picture>{#if image.avifSrcset}<source type="image/avif" srcset={image.avifSrcset} sizes="(max-width:600px) 43vw, 300px"/>{/if}<img src={image.src} srcset={image.srcset} sizes="(max-width:600px) 43vw, 300px" width={image.width} height={image.height} alt={image.alt} loading="lazy"/></picture><span>Explore the collection <Icon size={14}/></span></div><h3>{garment.title}<Icon size={17}/></h3><p>{isLayer(garment.slug)?'Layers with a shared identity.':'A team look, made your own.'}</p></a>{/each}</div>{/if}
 <div class="apparel-footnote"><p>Images are illustrative style references. Garments, branding and artwork placement are confirmed for your quotation.</p><a class="text-link" href={resolve('/corporate-apparel')}>Explore Corporate Apparel <Icon size={17}/></a></div></div></section>
