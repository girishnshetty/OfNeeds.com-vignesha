<script lang="ts">
 import {compare} from '$lib/compare';
 let {id,name}:{id:string;name:string}=$props();
 const selected=$derived($compare.includes(id));
</script>
<button class="product-compare-toggle" type="button" aria-pressed={selected} aria-label={(selected?'Remove ':'Compare ')+name+(selected?' from comparison':'')} onclick={()=>compare.toggle(id)}><span aria-hidden="true">{selected?'✓':'+'}</span>{selected?'In comparison':'Compare'}</button>
