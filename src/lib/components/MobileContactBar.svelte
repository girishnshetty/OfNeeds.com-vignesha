<script lang="ts">
 import { resolve } from '$app/paths';
 import { whatsappUrl } from '$lib/data/site';
 import Icon from './Icon.svelte';
 import {site} from '$lib/data/site';

</script>
<div class="mobile-contact-bar" aria-label="Contact OfNeeds"><a href={'tel:'+site.phoneLink}><Icon name="phone" size={17}/>Call</a><a href={whatsappUrl()} target="_blank" rel="external noopener noreferrer"><Icon name="chat" size={17}/>WhatsApp</a><a href={resolve('/contact#detailed-quote')}>Request Quote <Icon size={17}/></a></div>
