<script lang="ts">
 import { resolve } from '$app/paths';
 import Seo from '$lib/components/Seo.svelte';
 import Faq from '$lib/components/Faq.svelte';
 import { cataloguePath } from '$lib/catalogue-library';
 import ProductGrid from '$lib/components/ProductGrid.svelte';
 import RecentlyViewed from '$lib/components/RecentlyViewed.svelte';
 import Icon from '$lib/components/Icon.svelte';
 import QuoteTrigger from '$lib/components/QuoteTrigger.svelte';
 import CompareButton from '$lib/components/CompareButton.svelte';
 import ProductEnquiry from '$lib/components/ProductEnquiry.svelte';
 import { quote } from '$lib/quote';
 import { whatsappUrl,site } from '$lib/data/site';
 import { track } from '$lib/analytics';
 import { rememberProduct } from '$lib/recent-products';
 import { canonical, faqSchema } from '$lib/seo';
 import { afterNavigate } from '$app/navigation';
 import productGuidance from '$lib/data/product-guidance.json';
 let {data}=$props();const product=$derived(data.product);
 const guidance=$derived(productGuidance[product.id as keyof typeof productGuidance]||[]);
 let quantity=$state(1);let added=$state(false);let imageIndex=$state(0);let selectedColour=$state('');let selectedSize=$state('');let zoomed=$state(false);let zoomOpen=$state(false);let dialog=$state<HTMLDialogElement>();
 const gallery=$derived(product.gallery?.length?product.gallery:[product.photo]);const image=$derived(gallery[imageIndex]||gallery[0]);
 afterNavigate(()=>{quantity=1;added=false;imageIndex=0;selectedColour='';selectedSize='';zoomed=false;dialog?.close();rememberProduct(product.id);track('Product Viewed',{product_id:product.id});});
 const valid=$derived(Number.isSafeInteger(quantity)&&quantity>=1&&quantity<=1000000);
 const specs=$derived([['Product code',product.sku],['Model',product.model],['Fabric weight',product.gsm ? product.gsm+' GSM' : undefined],['Brand',product.brand],['Material',product.material||product.fabric],['Colours',product.colours?.join(', ')],['Sizes',product.sizes?.join(', ')],['Dimensions / capacity',product.dimensions],['Minimum order quantity',product.moq?.toString()],['Branding',product.brandingMethods?.join(', ')],['Production guidance',product.leadTime]].filter(entry=>entry[1]));
 const questions = $derived(product.faqs ?? [{
  question: 'What should I include in a bulk request for ' + product.name + '?',
  answer: product.kind === 'package'
   ? 'Share the number of recipients, branding needs, delivery locations and arrival date. The written quote confirms what is included, along with any taxes, packing and delivery charges.'
   : 'Share your preferred model, quantity, logo placement and delivery date. OfNeeds confirms suitable specifications, customization and minimum quantities for the selected product.'
 }]);
 const productSchema=$derived({
  '@type':product.kind==='package'?'Product':'Service',name:product.name,description:product.description,
  image:gallery.map(p=>site.origin+p.src),url:canonical(product.href),category:product.category,
  ...(product.sku?{sku:product.sku}:{}),
  ...(product.model?{model:product.model}:{}),
  ...(product.kind==='package'&&product.material?{material:product.material}:{}),
  ...(product.brand?{brand:{'@type':'Brand',name:product.brand}}:{}),
  ...(product.kind==='selection'?{serviceType:product.category+' sourcing and logo customization',provider:{'@id':site.origin+'/#organization'},areaServed:{'@type':'Country',name:'India'}}:{}),
  ...(product.priceVerified&&product.price!==null?{offers:{'@type':'Offer',price:product.price,priceCurrency:'INR',url:canonical(product.href),seller:{'@id':site.origin+'/#organization'}}}:{})
 });
 const enquiry=$derived(whatsappUrl(`Hi OfNeeds, please quote for ${product.name}.\nApproximate quantity: ${valid?quantity:'To discuss'}.${selectedColour?'\nPreferred colour: '+selectedColour:''}${selectedSize?'\nPreferred size: '+selectedSize:''}\nPlease confirm models, branding, GST, delivery and availability.`));
</script>
<Seo title={product.name+' for Corporate Gifting | OfNeeds'} description={product.description+' Explore this corporate gifting selection and request confirmed specifications, availability, branding and pricing from OfNeeds.'} crumb={product.name} trail={[{name:'Home',path:'/'},{name:'Products',path:'/products'},{name:product.name,path:product.href}]} image={product.photo} extra={[productSchema, faqSchema(questions)]}/>
<section class="section product-detail-section"><div class="container"><nav class="breadcrumbs" aria-label="Breadcrumb"><a href={resolve('/')}>Home</a><span aria-hidden="true">/</span><a href={resolve('/products')}>Products</a><span aria-hidden="true">/</span><span aria-current="page">{product.name}</span></nav><div class="product-detail-layout">
 <figure class="detail-image"><picture class="detail-main-photo">{#if image.avifSrcset}<source type="image/avif" srcset={image.avifSrcset} sizes="(max-width:800px) 90vw, 46vw"/>{/if}<img src={image.src} srcset={image.srcset} sizes="(max-width:800px) 90vw, 46vw" width={image.width} height={image.height} alt={image.alt} fetchpriority="high" style:object-fit={image.fit}/></picture><button class="product-zoom-button" type="button" onclick={()=>{zoomed=false;zoomOpen=true;dialog?.showModal();}}><Icon name="zoom" size={18}/>View larger</button>{#if gallery.length>1}<div class="gallery-thumbnails">{#each gallery as photo,index (photo.src)}<button type="button" aria-label={'View image '+(index+1)+' of '+product.name} aria-pressed={imageIndex===index} onclick={()=>imageIndex=index}><img src={photo.src} alt={photo.alt} width="64" height="64" loading="lazy"/></button>{/each}</div>{/if}<figcaption>Reference presentation. Exact models and final branding are confirmed in your quotation.</figcaption></figure>
 <div class="detail-copy"><p class="eyebrow">{product.category}</p><h1>{product.name}</h1><p>{product.description}</p><strong class="detail-price">{product.priceVerified&&product.price!==null?`₹${product.price.toLocaleString('en-IN')} / kit`:'Quoted to your requirement'}</strong>
 {#if product.inclusions}<h2>What’s in the kit</h2><ul class="inclusions">{#each product.inclusions as item (item)}<li>{item}</li>{/each}</ul>{/if}
 {#if specs.length}<dl class="specifications">{#each specs as [label,value] (label)}<div><dt>{label}</dt><dd>{value}</dd></div>{/each}</dl>{/if}
 {#if product.sizeChart?.length}<table class="product-size-chart"><caption>Size chart for {product.name}</caption><thead><tr><th scope="col">Size</th><th scope="col">Measurement</th></tr></thead><tbody>{#each product.sizeChart as row (row.size)}<tr><th scope="row">{row.size}</th><td>{row.measurement}</td></tr>{/each}</tbody></table>{/if}
 <p class="model-note">Tell us your preferred model, finish and branding. We’ll confirm specifications, minimum quantity and production timing before you approve an order.</p>
 {#if product.colours?.length||product.sizes?.length}<p class="fineprint">Optional preferences for your WhatsApp enquiry</p><div class="detail-options">{#if product.colours?.length}<label>Preferred colour<select bind:value={selectedColour}><option value="">To discuss</option>{#each product.colours as colour (colour)}<option>{colour}</option>{/each}</select></label>{/if}{#if product.sizes?.length}<label>Preferred size<select bind:value={selectedSize}><option value="">To discuss</option>{#each product.sizes as size (size)}<option>{size}</option>{/each}</select></label>{/if}</div>{/if}
 <form class="detail-enquiry" onsubmit={event=>{event.preventDefault();if(valid){quote.add(product.id,quantity);added=true;}}}><label for="detail-quantity">Approximate quantity<input id="detail-quantity" type="number" min="1" max="1000000" step="1" required bind:value={quantity}/></label><button class="button" type="submit" disabled={!valid}>Add to Enquiry Shortlist <Icon size={17}/></button></form>
 {#if added}<p class="selection-feedback" role="status">Product and quantity saved. <a href={resolve('/contact#detailed-quote')}>Review your shortlist and request a quote →</a></p>{/if}
 <CompareButton id={product.id} name={product.name}/><div class="detail-quote-actions"><a class="button button-outline" href="#product-enquiry">Enquire Now <Icon size={16}/></a><QuoteTrigger productId={product.id} {quantity}/></div>
 <a class="text-link" href={enquiry} target="_blank" rel="external noopener noreferrer"><Icon name="chat" size={17}/>WhatsApp Enquiry ↗</a><p class="fineprint">GST, branding, packaging, delivery and availability are confirmed in your written quotation.</p><a class="text-link" href={resolve(product.categoryHref as `/${string}`)}>Explore this category <Icon size={16}/></a>
 </div>
</div></div></section>
<section class="section product-enquiry-section"><div class="container"><ProductEnquiry productName={product.name} {quantity}/></div></section>
{#if guidance.length}<section class="section"><div class="container landing-details"><div class="prose">{#each guidance as item (item.title)}<section><h2>{item.title}</h2><p>{item.text}</p></section>{/each}</div><aside class="brief-card"><h2>Make the quotation comparable</h2><p>Include quantity, a per-recipient budget, your required date and delivery locations. Ask for product specifications, logo application, packaging, applicable taxes and delivery charges in one written proposal.</p><a class="text-link" href={resolve('/insights/write-a-bulk-corporate-gifting-brief')}>Read the bulk gifting brief checklist →</a>{#if product.catalogueSource}<a class="text-link" href={resolve(cataloguePath(product.catalogueSource.id))}>{product.catalogueSource.title} →</a>{:else}<a class="text-link" href={resolve("/catalogues")}>Browse reference catalogues →</a>{/if}</aside></div></section>{/if}
<section class="section section-muted"><div class="container"><div class="section-heading"><div><p class="eyebrow">A little more inspiration</p><h2>Related Products</h2></div><a class="text-link" href={resolve('/products')}>Explore all products <Icon size={16}/></a></div><ProductGrid items={data.related}/></div></section>
<Faq items={questions} heading="Bulk ordering questions"/>
<RecentlyViewed currentId={product.id}/>
<dialog class="image-zoom-dialog" bind:this={dialog} onclose={()=>{zoomed=false;zoomOpen=false;}} aria-label={product.name+' image viewer'}><div class="zoom-toolbar"><strong>{product.name}</strong><button type="button" onclick={()=>zoomed=!zoomed}>{zoomed?'Fit image':'Zoom in'}</button><button type="button" onclick={()=>dialog?.close()}>Close <span aria-hidden="true">×</span></button></div><div class="zoom-canvas" class:zoomed>{#if zoomOpen}<img src={image.srcset?.split(',').at(-1)?.trim().split(' ')[0]||image.src} alt={image.alt} width={image.width} height={image.height}/>{/if}</div></dialog>

<style>
.detail-main-photo { display: block; }
.detail-main-photo img { width: 100%; height: 430px; object-fit: contain; }
.product-size-chart { margin-block: 16px; border-collapse: collapse; text-align: left; width: 100%; }
.product-size-chart th, .product-size-chart td { padding: 7px 10px; border: 1px solid var(--line); }
@media (max-width: 900px) { .detail-main-photo img { height: 330px; } }
</style>
