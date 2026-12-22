<script lang="ts">
 import {resolve} from '$app/paths';
 import {budgetRanges} from '$lib/data/products';
 import Icon from './Icon.svelte';
 const paths=[
  {audience:'HR & people teams', title:'Welcome your next hire', body:'Build a consistent first-day experience for new starters and distributed teams.', href:'/employee-welcome-kits-bangalore'},
  {audience:'Procurement & operations', title:'Outfit your workforce', body:'Explore branded polos, jackets and uniforms, with one brief for quantities and specifications.', href:'/corporate-apparel'},
  {audience:'Marketing & client teams', title:'Make a lasting impression', body:'Find merchandise for events, useful client gifts and thoughtful branded packaging.', href:'/customized-corporate-gifts'}
 ];
</script>
<section class="section buying-paths" aria-labelledby="buying-paths-heading"><div class="container">
 <div class="catalogue-section-heading"><div><p class="eyebrow">Built around your brief</p><h2 id="buying-paths-heading">What are you planning?</h2></div><a class="text-link" href="#gift-finder">Try the gifting planner <Icon size={16}/></a></div>
 <div class="buying-path-grid">{#each paths as path (path.href)}<a href={resolve(path.href as `/${string}`)}><p class="eyebrow">{path.audience}</p><h3>{path.title}</h3><p>{path.body}</p><span class="buying-path-arrow" aria-hidden="true"><Icon size={19}/></span></a>{/each}</div>
 <nav class="buying-budgets" aria-label="Browse gifts by budget"><strong>Browse by budget</strong><div>{#each budgetRanges as range (range.id)}<a href={resolve(('/products?budget='+range.id) as `/${string}`)}>{range.label}</a>{/each}</div></nav>
</div></section>
