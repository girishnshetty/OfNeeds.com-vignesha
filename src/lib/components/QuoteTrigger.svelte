<script lang="ts">
 import { resolve } from '$app/paths';
 import {quote} from '$lib/quote';
 import Icon from './Icon.svelte';
 import {track} from '$lib/analytics';
 let {label='Request a Quote',productId,quantity=1,styleClass='button button-orange'}:{label?:string;productId?:string;quantity?:number;styleClass?:string}=$props();
</script>
<a class={styleClass} href={resolve('/contact#detailed-quote')} onclick={()=>{if(productId)quote.add(productId,quantity);track(productId?'Product Enquiry':'Quote Started',productId?{product_id:productId}:{});}}>{label}<Icon size={16}/></a>
