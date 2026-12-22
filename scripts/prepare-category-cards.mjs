import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const cards=[
 {id:'apparel',title:'Corporate Apparel',href:'/corporate-apparel',source:'assets/category-originals/apparel-v2.png',alt:'Illustrative OfNeeds apparel collection with folded navy polo, sage T-shirt, jacket and cap'},
 {id:'gift-sets',title:'Corporate Gift Sets',href:'/custom-gift-sets',source:'static/branding-mockups/box-ofneeds-v1.png',alt:'OfNeeds gift-set mockup with diary, wallet, keyring, pen, mug and bottle'},
 {id:'welcome',title:'Employee Welcome Kits',href:'/employee-welcome-kits-bangalore',source:'assets/category-originals/welcome-v2.png',alt:'Illustrative OfNeeds employee welcome assortment with apparel, backpack, bottle and work essentials'},
 {id:'bags',title:'Bags & Backpacks',href:'/corporate-backpacks',source:'assets/category-originals/bags-v2.png',alt:'Studio mockup of a black Wesley backpack beside an off-white OfNeeds canvas tote'},
 {id:'drinkware',title:'Bottles & Mugs',href:'/corporate-drinkware',source:'assets/category-originals/drinkware-v2.png',alt:'OfNeeds bottle-and-mug mockup with paired dark and white bottles and a black handled mug'},
 {id:'diaries',title:'Diaries & Pens',href:'/corporate-diaries',source:'assets/category-originals/diaries-v2.png',alt:'Studio mockup of an OfNeeds black diary and matching pen'},
 {id:'tech',title:'Electronics & Tech',href:'/tech-corporate-gifts',source:'assets/category-originals/tech-v2.png',alt:'Illustrative technology gift category with teal headphones and a compact white keyboard'},
 {id:'awards',title:'Trophies & Awards',href:'/corporate-trophies',source:'assets/category-originals/awards-v2.png',alt:'Studio presentation mockup of three glass star awards on black bases'}
];
await mkdir('static/media',{recursive:true});
const output=[];
for(const card of cards){
 const input=await readFile(card.source);
 // Fit the whole product photograph in a common 4:3 panel; never crop product edges.
 const framed=await sharp(input).resize({width:1200,height:900,fit:'contain',background:'#f1f5fa'}).png().toBuffer();
 const formats={webp:[],avif:[]};
 for(const width of [360,640,960])for(const format of ['webp','avif']){
  const data=await sharp(framed).resize({width}).toFormat(format,{quality:format==='avif'?63:84}).toBuffer();
  const src='/media/category-'+card.id+'-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,data);formats[format].push({src,width,bytes:data.length});
 }
 output.push({...card,photo:{src:formats.webp.at(-1).src,srcset:formats.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:formats.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:1200,height:900,alt:card.alt}});
 console.log(card.id+': '+formats.avif.find(v=>v.width===640).bytes+' bytes at 640 px AVIF');
}
await writeFile('src/lib/data/category-cards.json',JSON.stringify(output,null,2)+'\n');
