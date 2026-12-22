import { createRequire } from 'node:module';
import { readFile,writeFile,mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const originals={ 't-shirts':'tshirt','notebooks':'notebook','caps':'caps','trophies':'trophy','steel-sipper-bottle':'steel-sipper-bottle','jackets':'jacket','reusable-tote-bag':'eco-tote-bag','backpacks':'back-bags' };
let manifest={};try{manifest=JSON.parse(await readFile('src/lib/data/catalogue-media.json','utf8'));}catch{/* First generation. */}await mkdir('static/media',{recursive:true});
for(const [id,file] of Object.entries(originals)){
 const source='/product-images/'+file+'.png';const input=await readFile('static'+source);const meta=await sharp(input).metadata();const variants={webp:[],avif:[]};
 for(const width of [...new Set([240,480,Math.min(meta.width,800)].filter(w=>w<=meta.width))].sort((a,b)=>a-b))for(const format of ['webp','avif']){
  const image=sharp(input).rotate().resize({width,withoutEnlargement:true});
  const {data,info}=await image[format]({quality:format==='avif'?66:83,effort:format==='avif'?5:5}).toBuffer({resolveWithObject:true});
  const src='/media/product-'+id+'-'+info.width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,data);variants[format].push({src,width:info.width,height:info.height,bytes:data.length});
 }
 const standard=variants.webp.at(-1);manifest[id]={src:standard.src,srcset:variants.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:variants.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:standard.width,height:standard.height,alt:'Original OfNeeds '+id.replaceAll('-',' ')+' product reference; exact model confirmed in quote',fit:'contain',position:'50% 50%'};
 console.log(id+': '+input.length+' source bytes → '+standard.bytes+' WebP bytes');
}
await writeFile('src/lib/data/catalogue-media.json',JSON.stringify(manifest,null,2)+'\n');
