<script lang="ts">
 import { resolve } from '$app/paths';
 import { photography } from '$lib/data/photography';
 import Icon from './Icon.svelte';
 let moving=$state(true);
</script>
<div class="gift-composition" class:is-still={!moving}>
 <div class="composition-orbit" aria-hidden="true"></div>
 <a class="composition-card composition-apparel" href={resolve('/corporate-apparel')}><span class="composition-label">Wear your identity</span><div class="composition-garments"><img src="/product-images/tshirt.png" alt="Folded branded T-shirt from the original OfNeeds assets" width="500" height="500" fetchpriority="high"/><img src="/product-images/jacket.png" alt="Original corporate jacket reference" width="468" height="517" loading="eager"/></div><strong>Corporate apparel <Icon size={15}/></strong></a>
 <a class="composition-card composition-kit" href={resolve('/employee-welcome-kits-bangalore')}><span class="composition-label">A great first impression</span><img src={photography.welcome.src} srcset={photography.welcome.srcset} sizes="(max-width:600px) 58vw, 360px" width={photography.welcome.width} height={photography.welcome.height} alt={photography.welcome.alt} fetchpriority="high"/><strong>Good things, together.<Icon size={17}/></strong><span class="composition-sub">Welcome kits. Made around your people.</span></a>
 <a class="composition-card composition-bottle" href={resolve('/customized-water-bottles')}><img src="/product-images/steel-sipper-bottle.png" alt="Original OfNeeds steel sipper bottle reference" width="500" height="500"/><span>Everyday essentials <Icon size={14}/></span></a>
 <a class="composition-card composition-bag" href={resolve('/corporate-backpacks')}><img src="/product-images/back-bags.png" alt="Original backpack product reference; model and branding confirmed on enquiry" width="500" height="500"/><span>Ready for the commute <Icon size={14}/></span></a>
 <a class="composition-card composition-notebook" href={resolve('/corporate-diaries')}><img src="/product-images/notebook.png" alt="Original notebook product reference" width="500" height="500"/><span>Room for good ideas <Icon size={14}/></span></a>
 <div class="composition-note"><Icon name="pen" size={15}/>Your logo. A personal touch.</div>
 <button class="composition-motion" type="button" aria-pressed={!moving} onclick={()=>moving=!moving}>{moving?'Pause motion':'Resume motion'}</button>
</div>
