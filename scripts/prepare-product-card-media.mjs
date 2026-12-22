import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const sources={'t-shirts':'tshirt','notebooks':'notebook','caps':'caps','trophies':'trophy','steel-sipper-bottle':'steel-sipper-bottle','jackets':'jacket','reusable-tote-bag':'eco-tote-bag','backpacks':'back-bags'};
const originals=JSON.parse(await readFile('src/lib/data/catalogue-media.json','utf8'));
const manifest={};
await mkdir('static/media',{recursive:true});
for(const [id,file] of Object.entries(sources)){
 const source=await readFile('static/product-images/'+file+'.png');
 // Normalize only the empty canvas. Preserve the original product and all edges.
 const trimmed=await sharp(source).rotate().trim({threshold:10}).png().toBuffer();
 const framed=await sharp(trimmed).resize({width:720,height:500,fit:'contain',background:'#f3f5f4'}).flatten({background:'#f3f5f4'}).extend({left:40,right:40,top:30,bottom:70,background:'#f3f5f4'}).png().toBuffer();
 const formats={webp:[],avif:[]};
 for(const width of [320,640,800])for(const format of ['webp','avif']){
  const image=await sharp(framed).resize({width}).toFormat(format,{quality:format==='avif'?65:85}).toBuffer();
  const src='/media/card-'+id+'-'+width+'.'+createHash('sha256').update(image).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,image);formats[format].push({src,width});
 }
 manifest[id]={src:formats.webp.at(-1).src,srcset:formats.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:formats.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:800,height:600,alt:originals[id].alt,fit:'cover',position:'50% 50%'};
 console.log(id+' framed');
}
await writeFile('src/lib/data/product-card-media.json',JSON.stringify(manifest,null,2)+'\n');
