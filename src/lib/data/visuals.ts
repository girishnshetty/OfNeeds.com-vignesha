import {photography,type Photography} from './photography';
import collectionMedia from './collection-media.json';
import productMedia from './catalogue-media.json';
const hero=(name:string,alt:string):Photography=>({src:'/hero-carousel/'+name+'-800.webp',srcset:[480,800,1254].map(width=>'/hero-carousel/'+name+'-'+width+'.webp '+width+'w').join(', '),width:800,height:800,alt,position:'50% 50%',fit:'contain'});
const generated=Object.fromEntries(Object.entries(collectionMedia).map(([key,value])=>[key,{...value,fit:'contain' as const}])) as Record<keyof typeof collectionMedia,Photography>;
export const visuals={...photography,...generated,
 apparelScene:hero('apparel','Illustrative apparel collection with polo, round-neck shirt, cap and jacket'),
 executiveScene:hero('branded-executive','Illustrative executive gift presentation with a notebook, drinkware and desk accessories'),
 welcomeBrandedScene:hero('branded-welcome','Illustrative coordinated corporate welcome-gift presentation'),
 welcomeScene:hero('welcome','Illustrative onboarding presentation with a polo, bag, notebook, pen and bottle'),
 deskScene:hero('desk','Illustrative coordinated desk and writing essentials'),
 ecoScene:hero('eco','Illustrative reusable corporate gifting collection'),
 techScene:hero('branded-tech','Illustrative technology gifting collection'),
 festiveScene:hero('festive','Illustrative festive corporate gifting presentation'),
 signatureScene:hero('branded-signature','Illustrative personalized recognition gift set'),
 pastelScene:hero('branded-pastel','Illustrative event merchandise and coordinated packaging')
};
export type VisualKey=keyof typeof visuals;
export const apparelVisuals:Record<string,Photography>={
 'corporate-polo-t-shirts':{...productMedia['polo-hero'],fit:'contain'},
 'round-neck-corporate-tshirts':photography.apparel,
 'corporate-shirts':generated['formal-shirts'],
 'customized-hoodies':generated['corporate-hoodies'],
 'customized-jackets':photography.jackets,
 'corporate-uniforms':generated['corporate-uniforms'],
 'customized-corporate-caps':photography.caps
};
