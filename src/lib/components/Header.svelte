<script lang="ts">
 import {resolve} from '$app/paths';
 import {afterNavigate} from '$app/navigation';
 import {page} from '$app/state';
 import {tick} from 'svelte';
 import {navigation} from '$lib/data/storefront-navigation';
 import {collections} from '$lib/data/collections';
 import {photography} from '$lib/data/photography';
 import {site,contactNumbers,whatsappUrl} from '$lib/data/site';
 import {quoteCount} from '$lib/quote';
 import QuoteTrigger from './QuoteTrigger.svelte';
 import Icon from './Icon.svelte';
 import SmartSearch from './SmartSearch.svelte';
 let active=$state('');let mobileOpen=$state(false);let header=$state<HTMLElement>();
 const menus=navigation.filter(group=>['apparel','gifts','solutions'].includes(group.id));
 function close(){active='';mobileOpen=false;}
 async function keyboard(event:KeyboardEvent,id:string){if(event.key==='ArrowDown'){event.preventDefault();active=id;await tick();header?.querySelector<HTMLAnchorElement>('#catalogue-menu-'+id+' .catalogue-menu-links a')?.focus();}}
 function escape(){if(active){const id=active;active='';document.getElementById('catalogue-trigger-'+id)?.focus();}else if(mobileOpen){mobileOpen=false;document.getElementById('catalogue-mobile-toggle')?.focus();}}
 afterNavigate(close);
</script>
<svelte:window onkeydown={event=>{if(event.key==='Escape')escape();}} onclick={event=>{if(header&&event.target instanceof Node&&!header.contains(event.target))close();}}/>
<div class="enterprise-announcement"><div class="container"><span>Corporate gifting, thoughtfully brought together.</span><a href={resolve('/catalogues')}>Explore our catalogues <Icon size={13}/></a></div></div>
<header class="site-header catalogue-header" bind:this={header}>
 <div class="catalogue-topbar"><div class="container"><div class="topbar-contacts">{#each contactNumbers as phone (phone.href)}<a href={'tel:'+phone.href}><Icon name="phone" size={12}/>{phone.display}</a>{/each}<a href={'mailto:'+site.email}><Icon name="mail" size={13}/>{site.email}</a></div><div><a href={resolve('/contact#detailed-quote')}>Bulk order enquiry</a><a href={whatsappUrl()} target="_blank" rel="external noopener noreferrer">WhatsApp enquiry <Icon name="chat" size={13}/></a></div></div></div>
 <div class="container catalogue-mainbar"><a class="catalogue-brand" href={resolve('/')} aria-label="OfNeeds home" onclick={close}><picture><source type="image/webp" srcset="/ofneeds-navbar-badge-256.webp"/><img src={site.navbarLogo} width="1254" height="1254" alt="OfNeeds — Brand it. Gift it. Own it."/></picture></a><SmartSearch/><QuoteTrigger/><a class="shortlist-link" href={resolve('/contact#detailed-quote')} aria-label={'Enquiry shortlist, '+$quoteCount+' products'}><Icon name="bag" size={23}/><span>{$quoteCount}</span></a><button class="catalogue-menu-toggle" id="catalogue-mobile-toggle" type="button" aria-label={mobileOpen?'Close menu':'Open menu'} aria-expanded={mobileOpen} aria-controls="catalogue-navigation" onclick={()=>{mobileOpen=!mobileOpen;active='';}}><Icon name={mobileOpen?'close':'menu'} size={25}/></button></div>
 <div class="catalogue-navigation-wrap"><nav id="catalogue-navigation" class:mobile-open={mobileOpen} class="container catalogue-navigation" aria-label="Main navigation"><a href={resolve('/')} aria-current={page.url.pathname==='/'?'page':undefined} onclick={close}>Home</a>
 <div class="catalogue-nav-group"><button id="catalogue-trigger-all" type="button" aria-expanded={active==='all'} aria-controls="catalogue-menu-all" onclick={()=>active=active==='all'?'':'all'} onkeydown={event=>keyboard(event,'all')}>All Products <Icon name="chevron" size={12}/></button><div id="catalogue-menu-all" class="catalogue-mega" hidden={active!=='all'}><div class="container catalogue-all-menu"><div><p class="eyebrow">Made for every business</p><h2>Find the right fit.<br/>Make it your own.</h2><a class="text-link" href={resolve('/products')} onclick={close}>Explore all products <Icon size={16}/></a><a class="text-link" href={resolve('/catalogues')} onclick={close}>Browse product catalogues <Icon size={16}/></a></div><div class="catalogue-menu-links">{#each collections.filter(c=>c.slug!=='corporate-apparel') as collection (collection.slug)}<a href={resolve(('/'+collection.slug) as `/${string}`)} onclick={close}>{collection.title}<Icon size={14}/></a>{/each}</div></div></div></div>
 {#each menus as group (group.id)}{#if group.id==='solutions'}<a href={resolve('/employee-welcome-kits-bangalore')} onclick={close}>Welcome Kits</a><a href={resolve('/brands')} onclick={close}>Brands</a>{/if}<div class="catalogue-nav-group"><button id={'catalogue-trigger-'+group.id} type="button" aria-expanded={active===group.id} aria-controls={'catalogue-menu-'+group.id} onclick={()=>active=active===group.id?'':group.id} onkeydown={event=>keyboard(event,group.id)}>{group.label}<Icon name="chevron" size={12}/></button><div class="catalogue-mega" id={'catalogue-menu-'+group.id} hidden={active!==group.id}><div class="container catalogue-group-menu"><div><p class="eyebrow">{group.label}</p><h2>{group.intro}</h2><a class="text-link" href={resolve(group.href as `/${string}`)} onclick={close}>Explore collection <Icon size={16}/></a></div><div class="catalogue-menu-links">{#each group.links as link (link.label)}<a href={resolve(link.href as `/${string}`)} onclick={close}><span><strong>{link.label}</strong><small>{link.description}</small></span><Icon size={15}/></a>{/each}</div><img src={photography[group.photo].src} srcset={photography[group.photo].srcset} sizes="240px" width={photography[group.photo].width} height={photography[group.photo].height} alt={photography[group.photo].alt} loading="lazy"/></div></div></div>{/each}
 <a href={resolve('/catalogues')} aria-current={page.url.pathname.startsWith('/catalogues')?'page':undefined} onclick={close}>Catalogues</a><a href={resolve('/about')} onclick={close}>About Us</a><a href={resolve('/contact#quote')} onclick={close}>Contact Us</a>
 </nav></div>
</header>
