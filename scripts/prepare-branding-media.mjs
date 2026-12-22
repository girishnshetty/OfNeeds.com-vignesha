import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const products=[
 {id:'shirt',label:'Polo T-shirt',source:'static/branding-mockups/polo-model-white-jeans-plain-v2.png',brandedSource:'static/branding-mockups/polo-model-white-jeans-ofneeds-v2.png',description:'Model wearing a white polo T-shirt and blue jeans',isModel:true},
 {id:'diary',label:'Diary',source:'static/product-images/notebook.png',description:'Black diary with a clasp closure'},
 {id:'bottle',label:'Bottles',source:'static/product-images/steel-sipper-bottle.png',description:'Dark and white bottles with a gold gift ribbon'},
 {id:'bag',label:'Backpack',source:'static/product-images/back-bags.png',description:'Black Wesley backpack with red zipper details'},
 {id:'box',label:'Gift set',source:'static/photography/custom-provided-684.webp',description:'Open black gift box with diary, wallet, keychain, mug, pen and bottle'}
];
await mkdir('static/media',{recursive:true});
const manifest=[];
for(const product of products){
 if(process.argv.includes('--polo-only')&&product.id!=='shirt'){
  const previous=JSON.parse(await readFile('src/lib/data/branding-comparisons.json','utf8'));
  manifest.push(previous.find(item=>item.id===product.id));continue;
 }
 const entry={...product};
 for(const variant of ['original','branded']){
  const source=variant==='original'?product.source:(product.brandedSource??'static/branding-mockups/'+product.id+'-ofneeds-v1.png');
  // Technical framing only: remove empty margins, contain and centre the full product.
  const input=await readFile(source);
  const trimmed=product.isModel?input:await sharp(input).trim({threshold:12}).toBuffer();
  const object=await sharp(trimmed).resize({width:product.isModel?1000:840,height:product.isModel?1000:800,fit:'inside'}).png().toBuffer({resolveWithObject:true});
  const canvas=await sharp({create:{width:1000,height:1000,channels:4,background:'#ffffff'}})
   .composite([{input:object.data,left:Math.round((1000-object.info.width)/2),top:Math.round((1000-object.info.height)/2)}]).png().toBuffer();
  const formats={webp:[],avif:[]};
  for(const width of [360,640,960])for(const format of ['webp','avif']){
   const data=await sharp(canvas).resize(width,width).toFormat(format,{quality:format==='avif'?63:84}).toBuffer();
   const src='/media/branding-'+product.id+'-'+variant+'-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
   await writeFile('static'+src,data);formats[format].push({src,width,bytes:data.length});
  }
  entry[variant]={src:formats.webp.at(-1).src,srcset:formats.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:formats.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:1000,height:1000,alt:product.description+(variant==='original'?(product.isModel?' — plain polo styling mockup':' — original catalogue product photo'):' — digital OfNeeds branding mockup with logo on '+(product.isModel?'the wearer’s left chest':'the product'))};
 }
 manifest.push(entry);
}
await writeFile('src/lib/data/branding-comparisons.json',JSON.stringify(manifest,null,2)+'\n');
console.log('Prepared '+manifest.length+' catalogue photo and branded mockup pairs.');
