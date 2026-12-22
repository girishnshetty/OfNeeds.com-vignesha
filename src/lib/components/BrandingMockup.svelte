<script lang="ts">
 import comparisons from '$lib/data/branding-comparisons.json';
 let {kind='shirt',branded=false}:{kind?:string;branded?:boolean}=$props();
 const product=$derived(comparisons.find(item=>item.id===kind)??comparisons[0]);
 const photo=$derived(branded?product.branded:product.original);
</script>

<picture class="mockup-artwork">
 <source type="image/avif" srcset={photo.avifSrcset} sizes="(max-width:680px) 90vw, 50vw"/>
 <img src={photo.src} srcset={photo.srcset} sizes="(max-width:680px) 90vw, 50vw" width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async"/>
</picture>
