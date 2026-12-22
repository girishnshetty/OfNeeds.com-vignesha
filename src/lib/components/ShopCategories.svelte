<script lang="ts">
 import {resolve} from '$app/paths';
 import cards from '$lib/data/category-cards.json';
 import {buyingCategories} from '$lib/data/buying-categories';
 import Icon from './Icon.svelte';
</script>

<section class="section shop-categories" id="products">
 <div class="container">
  <div class="catalogue-section-heading">
   <div><p class="eyebrow">For every team. Every occasion.</p><h2>Shop by Category</h2></div>
   <a class="text-link" href={resolve('/products')}>Explore the catalogue <Icon size={17}/></a>
  </div>
  <div class="shop-category-grid">
   {#each cards as category (category.id)}
    <a class="shop-category-card" href={resolve(category.href as `/${string}`)}>
     <div class="shop-category-image">
      <picture>
       <source type="image/avif" srcset={category.photo.avifSrcset} sizes="(max-width:680px) 45vw, (max-width:999px) 30vw, 23vw"/>
       <img src={category.photo.src} srcset={category.photo.srcset} sizes="(max-width:680px) 45vw, (max-width:999px) 30vw, 23vw" width={category.photo.width} height={category.photo.height} alt={category.photo.alt} loading="lazy" decoding="async"/>
      </picture>
     </div>
     <div class="shop-category-copy"><h3>{category.title}</h3><span><Icon size={17}/></span></div>
    </a>
   {/each}
  </div>
  <p class="category-presentation-note">Illustrative product presentations. Exact models and branding are confirmed in your quotation.</p>
  <details class="all-category-links">
   <summary>Explore all 19 gifting categories <Icon name="plus" size={16}/></summary>
   <nav aria-label="All corporate gifting categories">{#each buyingCategories as item (item.href)}<a href={resolve(item.href)}>{item.label}<Icon size={14}/></a>{/each}</nav>
  </details>
 </div>
</section>

<style>
 .shop-category-image{display:block;height:auto;aspect-ratio:4/3;padding:0;overflow:hidden;background:#f1f5fa}
 .shop-category-image picture{display:block;width:100%;height:100%}
 .shop-category-image img{display:block;width:100%;height:100%;max-width:none;max-height:none;padding:0;object-fit:cover;object-position:center}
 .shop-category-copy{min-height:65px}
 .category-presentation-note{font-size:11px;line-height:1.7;margin:18px 0 0;color:#526176}
 @media(max-width:680px){.shop-category-copy{min-height:61px;padding:15px 12px}.shop-category-copy h3{font-size:12px;line-height:1.45}.shop-category-copy>span{flex-shrink:0}.category-presentation-note{font-size:10px}}
 @media(prefers-reduced-motion:reduce){.shop-category-image img{transition:none}}
</style>
