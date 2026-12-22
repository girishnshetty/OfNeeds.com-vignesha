<script lang="ts">
 import {resolve} from '$app/paths';
 import occasions from '$lib/data/occasion-cards.json';
 import {budgetRanges} from '$lib/data/products';
 import Icon from './Icon.svelte';
</script>

<section class="section catalogue-occasions" id="occasions">
 <div class="container" id="solutions">
  <div class="catalogue-section-heading"><div><p class="eyebrow">Every moment deserves a thoughtful gesture</p><h2>Gifting for Every Occasion</h2></div></div>
  <div class="catalogue-occasion-grid">
   {#each occasions as occasion (occasion.id)}
    <a href={resolve(occasion.href as `/${string}`)}>
     <picture>
      <source type="image/avif" srcset={occasion.photo.avifSrcset} sizes="(max-width:680px) 45vw, (max-width:999px) 30vw, 23vw"/>
      <img src={occasion.photo.src} srcset={occasion.photo.srcset} sizes="(max-width:680px) 45vw, (max-width:999px) 30vw, 23vw" width={occasion.photo.width} height={occasion.photo.height} alt={occasion.photo.alt} loading="lazy" decoding="async"/>
     </picture>
     <div><h3>{occasion.label}<Icon size={16}/></h3><p>{occasion.description}</p></div>
    </a>
   {/each}
  </div>
  <p class="occasion-image-note">Illustrative gifting ideas. Contents and branding can be tailored to your brief.</p>
  <div class="catalogue-budget-links"><strong>Have a budget in mind?</strong>{#each budgetRanges as range (range.id)}<a href={resolve(('/contact?budget='+encodeURIComponent(range.label)+'#quote') as `/${string}`)}>{range.label}<Icon size={13}/></a>{/each}</div>
 </div>
</section>

<style>
 .catalogue-occasion-grid picture{display:block;aspect-ratio:4/3;overflow:hidden;background:#f7f0e6}
 .catalogue-occasion-grid picture img{display:block;width:100%;height:100%;padding:0;object-fit:cover;object-position:center}
 .catalogue-occasion-grid>a>div{min-height:98px}
 .occasion-image-note{font-size:11px;line-height:1.7;margin:18px 0 0;color:#526176}
 @media(max-width:680px){.catalogue-occasion-grid>a>div{min-height:104px}.occasion-image-note{font-size:10px}}
</style>
