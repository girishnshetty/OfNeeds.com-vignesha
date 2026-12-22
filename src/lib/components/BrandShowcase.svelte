<script lang="ts">
 import { logos } from '$lib/data/legacy';
 import { brands } from '$lib/data/editorial';
 let paused=$state(false);
 const verified=brands.filter(b=>b.verified&&b.logo);
 const clients=logos.map(logo=>({src:'/optimized/'+logo.src.split('/').pop()?.replace(/\.(png|jpg|webp)$/,'.webp'),alt:logo.alt==='Source logo'?'Socure logo':logo.alt==='Client logo'?'Wheels Box logo':logo.alt}));
 const items=verified.length?verified.map(b=>({src:b.logo!,alt:b.name})):clients;
</script>
<section class="brand-showcase" aria-labelledby="brand-showcase-heading"><div class="container"><div class="brand-showcase-heading"><h2 id="brand-showcase-heading">{verified.length?'Premium Brands. Endless Possibilities.':'Trusted by teams across industries.'}</h2><button type="button" aria-pressed={paused} onclick={()=>paused=!paused}>{paused?'Play logo carousel':'Pause logo carousel'}</button></div><div class="brand-marquee" class:is-paused={paused}><div class="brand-track"><div class="brand-group">{#each items as item (item.src)}<img src={item.src} alt={item.alt} width="160" height="64" loading="lazy" decoding="async"/>{/each}</div><div class="brand-group" aria-hidden="true">{#each items as item (item.src)}<img src={item.src} alt="" width="160" height="64" loading="lazy" decoding="async"/>{/each}</div></div></div>{#if !verified.length}<p class="brand-showcase-note">A preferred apparel brand in mind? <a href="/contact?collection=Branded%20apparel#quote">Let’s discuss sourcing options.</a></p>{/if}</div></section>
