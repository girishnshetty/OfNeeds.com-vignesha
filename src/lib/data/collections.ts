import { photography, type PhotoKey } from './photography';
import type { LandingPage } from './catalog';

export type Collection = {title:string;slug:string;group:string;photo:PhotoKey;ids:string[];detail:string};
export const collections: Collection[] = [
 {title:'Corporate laptop bags',slug:'corporate-laptop-bags',group:'Work essentials',photo:'backpacks',ids:['backpacks'],detail:'Plan laptop bags around device dimensions, padding, compartment layout and the way your team travels. Share your laptop sizes and carrying preferences so the selected model can be confirmed.'},
 {title:'Customized printing products',slug:'customized-printing-products',group:'Gifting',photo:'custom',ids:['t-shirts','notebooks','steel-sipper-bottle'],detail:'Compare logo printing and embroidery for apparel, stationery, drinkware and packaging. Artwork detail and material guide the finish. Ask for a proof for your selected product.'},
 { title: 'Corporate apparel', slug: 'corporate-apparel', group: 'Apparel', photo: 'apparel', ids: ['t-shirts','jackets'], detail: 'Build a coordinated apparel brief for everyday team wear, onboarding and events.' },
 { title: 'Polo T-shirts', slug: 'corporate-polo-t-shirts', group: 'Apparel', photo: 'apparel', ids: ['t-shirts'], detail: 'Compare polo styles around your preferred fabric, fit, size breakdown and logo placement.' },
 { title: 'Round-neck T-shirts', slug: 'round-neck-corporate-tshirts', group: 'Apparel', photo: 'apparel', ids: [], detail: 'Plan round-neck team T-shirts for company events, merchandise and employee programmes.' },
 { title: 'Corporate shirts', slug: 'corporate-shirts', group: 'Apparel', photo: 'apparel', ids: [], detail: 'Discuss shirts for office teams and events, with your preferred fit, fabric and size requirements.' },
 { title: 'Customized hoodies', slug: 'customized-hoodies', group: 'Apparel', photo: 'jackets', ids: [], detail: 'Share your hoodie style, fabric weight preferences, sizes and artwork for a sourcing proposal.' },
 { title: 'Jackets & sweatshirts', slug: 'customized-jackets', group: 'Apparel', photo: 'jackets', ids: ['jackets'], detail: 'Choose a direction for team layers, commuting and company offsites.' },
 { title: 'Corporate uniforms', slug: 'corporate-uniforms', group: 'Apparel', photo: 'apparel', ids: ['t-shirts','jackets'], detail: 'Plan a consistent team identity around working conditions, role, garment style and sizing.' },
 { title: 'Caps', slug: 'customized-corporate-caps', group: 'Apparel', photo: 'caps', ids: ['caps'], detail: 'Explore cap requirements for company events and promotional merchandise.' },
 { title: 'Laptop bags & backpacks', slug: 'corporate-backpacks', group: 'Work essentials', photo: 'backpacks', ids: ['backpacks'], detail: 'Consider capacity, laptop dimensions, carrying comfort and branding for the daily commute.' },
 { title: 'Diaries & notebooks', slug: 'corporate-diaries', group: 'Work essentials', photo: 'notebooks', ids: ['notebooks'], detail: 'Plan useful writing essentials with your preferred format, binding and brand treatment.' },
 { title: 'Premium pens', slug: 'customized-pens', group: 'Work essentials', photo: 'cataloguePens', ids: [], detail: 'Explore writing instruments in the catalogue and request confirmed model and branding options.' },
 { title: 'Water bottles & sippers', slug: 'customized-water-bottles', group: 'Work essentials', photo: 'drinkware', ids: ['steel-sipper-bottle'], detail: 'Build a drinkware brief around capacity, material, finish and daily use.' },
 { title: 'Coffee mugs', slug: 'corporate-mugs', group: 'Work essentials', photo: 'catalogueDrinkware', ids: [], detail: 'Discuss desk and pantry mugs with your preferred capacity, finish and logo artwork.' },
 { title: 'Electronic & tech gifts', slug: 'tech-corporate-gifts', group: 'Work essentials', photo: 'tech', ids: [], detail: 'Share the device type, compatibility requirements, quantity and budget for suitable sourcing options.' },
 { title: 'Corporate gift sets', slug: 'custom-gift-sets', group: 'Gifting', photo: 'custom', ids: ['notebooks','steel-sipper-bottle'], detail: 'Bring complementary products together in packaging designed around your occasion.' },
 { title: 'Employee welcome kits', slug: 'employee-welcome-kits-bangalore', group: 'Gifting', photo: 'welcome', ids: ['welcome-kit-1','welcome-kit-2'], detail: 'Start with an existing package or discuss a custom onboarding kit for your people.' },
 { title: 'Trophies & awards', slug: 'corporate-trophies', group: 'Gifting', photo: 'awards', ids: ['trophies'], detail: 'Plan recognition around your award categories, personalization and presentation.' },
 { title: 'Eco-friendly gifts', slug: 'eco-friendly-corporate-gifts', group: 'Gifting', photo: 'eco', ids: ['reusable-tote-bag'], detail: 'Explore reusable gifting ideas and ask for the selected product’s material specifications.' },
 { title: 'Promotional merchandise', slug: 'event-merchandise', group: 'Gifting', photo: 'events', ids: ['t-shirts','caps','notebooks'], detail: 'Create practical merchandise for conferences, launches and company gatherings.' },
 { title: 'Executive gifts', slug: 'corporate-gifts-for-clients', group: 'Gifting', photo: 'executive', ids: ['notebooks'], detail: 'Consider presentation, personalization and recipient preferences for client and leadership gifts.' },
 { title: 'Festive gifts', slug: 'corporate-gift-hampers', group: 'Gifting', photo: 'festive', ids: [], detail: 'Plan seasonal gifts around your recipient list, preferred contents and dispatch dates.' },
 { title: 'Customized corporate gifts', slug: 'customized-corporate-gifts', group: 'Gifting', photo: 'custom', ids: ['t-shirts','notebooks','steel-sipper-bottle'], detail: 'Plan corporate gifts with your company logo, from desk accessories and keychains to drinkware and customized gift boxes. Share the occasion, quantity and preferred finish for a sourcing quote.' }
];

const newSlugs = new Set(['corporate-laptop-bags','customized-printing-products','corporate-polo-t-shirts','round-neck-corporate-tshirts','corporate-shirts','customized-hoodies','corporate-uniforms','customized-corporate-caps','corporate-joining-kits','customized-corporate-gifts']);
const names: Record<string,string> = {'t-shirts':'Polo T-Shirts',jackets:'Jackets',caps:'Caps',notebooks:'Notebooks','steel-sipper-bottle':'Steel Sipper Bottle'};
export const categoryLandings: LandingPage[] = collections.filter(c=>newSlugs.has(c.slug)).map(c=>({
 slug:c.slug, title:`${c.title} for Businesses | OfNeeds`, h1:c.title,
 description:`${c.detail} Request ${c.title.toLowerCase()} sourcing and customization options from OfNeeds in Bengaluru, with delivery planning across India.`,
 intro:c.detail, eyebrow:'Made for your business', photo:photography[c.photo], image:photography[c.photo].src, imageAlt:photography[c.photo].alt,
 productNames:c.ids.map(id=>names[id]).filter(Boolean),
 sections:[
  {title:`Plan your ${c.title.toLowerCase()} requirement`,text:`${c.detail} Tell us who the products are for and how they will be used. Our team can discuss suitable options against your brief before you approve an order.`},
  {title:c.group==='Apparel'?'Get the fit and branding right':'Make the details feel like your brand',text:c.group==='Apparel'?'Bring your garment preferences, fabric requirements, colour direction and size breakdown. Printing or embroidery suitability depends on the selected garment and artwork; confirm the method and placement before production.':'Share the preferred product mix, logo artwork and packaging direction. Ask for the selected model’s specifications and an artwork proof so your team can review the final proposal.'},
  {title:'A complete quotation for your team',text:'Include quantity, budget, delivery city and required date. Product specifications, sourcing, minimum quantities, branding, taxes, packing and delivery are confirmed in your written quotation. Bengaluru-based OfNeeds supports corporate gifting requirements across India.'}
 ],
 checklist:c.group==='Apparel'?['Garment style, fabric and fit preferences','Colour direction and size breakdown','Logo artwork and placement','Quantity, budget, city and required date']:['Recipient group and occasion','Product and packaging preferences','Quantity and per-person budget','Logo artwork, destinations and required date'],
 related:c.group==='Apparel'?['corporate-apparel','employee-welcome-kits-bangalore','event-merchandise']:['custom-gift-sets','employee-welcome-kits-bangalore','corporate-gifting-bangalore']
}));
