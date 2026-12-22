<script lang="ts">
 import {resolve} from '$app/paths';
 import type {Product} from '$lib/data/catalog';
 import cardMedia from '$lib/data/product-card-media.json';
 import brandedMedia from '$lib/data/branded-product-media.json';
 import {quote} from '$lib/quote';
 import QuoteTrigger from './QuoteTrigger.svelte';
 import Icon from './Icon.svelte';
 import CompareButton from './CompareButton.svelte';
 let {product}:{product:Product}=$props();
 const selected=$derived($quote.some(item=>item.id===product.id));
 const media=$derived(brandedMedia[product.id as keyof typeof brandedMedia]??cardMedia[product.id as keyof typeof cardMedia]??product.photo);
 let feedback=$state('');
 function shortlist(){if(selected){quote.remove(product.id);feedback=product.name+' removed from shortlist.';}else{quote.add(product.id,1);feedback=product.name+' added to enquiry shortlist.';}}
</script>
<article class="selection-card catalogue-product-card">
 <div class="product-card-image-wrap"><a class="selection-image" href={resolve(product.href as `/${string}`)} aria-label={(product.kind==='package'?'Welcome kit':'Customize with your logo')+' — View '+product.name}><picture>{#if media.avifSrcset}<source type="image/avif" srcset={media.avifSrcset} sizes="(max-width:600px) 44vw, (max-width:1000px) 29vw, 23vw"/>{/if}<img src={media.src} srcset={media.srcset} sizes="(max-width:600px) 44vw, (max-width:1000px) 29vw, 23vw" width={media.width} height={media.height} alt={media.alt} loading="lazy" decoding="async" style:object-fit={media.fit}/></picture><span class="selection-badge">{product.kind==='package'?'Welcome kit':'Customize with your logo'}</span></a><button type="button" class="card-shortlist-button" class:selected aria-label={(selected?'Remove ':'Add ')+product.name+(selected?' from shortlist':' to enquiry shortlist')} aria-pressed={selected} onclick={shortlist}><Icon name={selected?'check':'plus'} size={19}/></button></div>
 <div class="selection-copy"><p class="eyebrow">{product.brand?product.brand+' · ':''}{product.category}</p><h3><a href={resolve(product.href as `/${string}`)}>{product.name}</a></h3><p class="product-card-description">{product.description}</p><strong class="selection-price">{product.priceVerified&&product.price!==null?'₹'+product.price.toLocaleString('en-IN')+' / kit':'Contact for Pricing'}</strong><p class="fineprint">{product.priceVerified?'Branding, GST & delivery confirmed in quote.':'Models & branding confirmed in your quote.'}</p><div class="selection-actions"><a class="text-link" href={resolve(product.href as `/${string}`)}>View Details<Icon size={14}/></a><QuoteTrigger productId={product.id} quantity={$quote.find(item=>item.id===product.id)?.quantity??1} styleClass="button button-small"/></div><span class="sr-only" role="status">{feedback}</span></div>
 <div class="product-card-compare"><CompareButton id={product.id} name={product.name}/></div>
</article>

<style>
 .catalogue-product-card .selection-image{position:relative;display:block;width:100%;height:auto;aspect-ratio:4/3;padding:0;background:#f3f5f4}
 .selection-image picture{position:absolute;inset:0;display:block}
 .catalogue-product-card .selection-image img{display:block;width:100%;height:100%;max-width:none;max-height:none;padding:0;background:transparent;object-position:center;transform:none}
 .catalogue-product-card:hover .selection-image img{transform:none}
 .selection-badge{z-index:1}
</style>
