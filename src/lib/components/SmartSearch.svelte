<script lang="ts">
 import {resolve} from '$app/paths';
 import {goto,afterNavigate} from '$app/navigation';
 import {tick} from 'svelte';
 import {productSelections} from '$lib/data/products';
 import {searchProducts} from '$lib/discovery';
 import Icon from './Icon.svelte';
 let query=$state('');let open=$state(false);let active=$state(-1);let root=$state<HTMLFormElement>();
 const suggestions=$derived(query.trim().length>=2?searchProducts(productSelections,query).slice(0,6):[]);
 const expanded=$derived(open&&query.trim().length>=2);
 function close(){open=false;active=-1;}
 async function keyboard(event:KeyboardEvent){
  if(event.key==='Escape'){close();return;}
  if(event.key==='ArrowDown'||event.key==='ArrowUp'){
   event.preventDefault();open=true;
   if(suggestions.length){active=active<0?(event.key==='ArrowDown'?0:suggestions.length-1):(active+(event.key==='ArrowDown'?1:-1)+suggestions.length)%suggestions.length;await tick();root?.querySelector('#gift-search-option-'+active)?.scrollIntoView({block:'nearest'});}
  }else if(event.key==='Enter'&&expanded&&active>=0&&suggestions[active]){
   event.preventDefault();const href=suggestions[active].href;close();void goto(resolve(href as `/${string}`));
  }
 }
 afterNavigate(close);
</script>
<svelte:window onclick={event=>{if(root&&event.target instanceof Node&&!root.contains(event.target))close();}}/>
<form bind:this={root} role="search" action={resolve('/products')} method="GET" class="catalogue-search smart-search" onsubmit={close} onfocusout={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))close();}}>
 <label class="sr-only" for="catalogue-search">Search corporate gifts</label>
 <input id="catalogue-search" name="q" type="search" role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls="gift-search-options" aria-activedescendant={expanded&&active>=0?'gift-search-option-'+active:undefined} placeholder="Search polos, welcome kits, gifts…" maxlength="100" autocomplete="off" bind:value={query} oninput={()=>{open=true;active=-1;}} onfocus={()=>open=true} onkeydown={keyboard}/>
 <button type="submit" aria-label="Search products"><Icon name="search" size={20}/></button>
 {#if expanded}<div class="search-suggestions"><p class="search-suggestions-title">{suggestions.length?'Suggested selections':'No matching selections'}</p><ul id="gift-search-options" role="listbox" aria-label="Product suggestions">{#each suggestions as product,index (product.id)}<li role="presentation"><a role="option" id={'gift-search-option-'+index} aria-selected={active===index} href={resolve(product.href as `/${string}`)} tabindex="-1" onclick={close}><span><strong>{product.name}</strong><small>{product.category}</small></span><Icon size={16}/></a></li>{/each}</ul><button class="search-all-results" type="submit">{suggestions.length?'See all matching products':'Search catalogue or request sourcing'} <Icon size={15}/></button></div>{/if}
</form>
