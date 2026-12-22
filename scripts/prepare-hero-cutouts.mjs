import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const manifest={};
for(const [key,alt] of Object.entries({
 executive:'Illustrative executive gift set with black gift boxes, gold ribbon, notebook, bottle, globe and leather case on a transparent background',
 welcome:'Illustrative welcome kit with white polo, bottle, mug, notebook and pen on pastel-blue display stands, with transparent surroundings'
})){
 const input=await sharp(await readFile('static/hero-carousel/'+key+'-cutout-v2.png')).trim({threshold:8}).png().toBuffer();
 const variants={webp:[],avif:[]};
 for(const width of [480,640,800,1200])for(const format of ['webp','avif']){
  const {data,info}=await sharp(input).resize({width}).toFormat(format,{quality:format==='avif'?65:85}).toBuffer({resolveWithObject:true});
  const src='/media/hero-'+key+'-cutout-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,data);variants[format].push({src,width:info.width,height:info.height,bytes:data.length});
 }
 const standard=variants.webp.at(-1);
 manifest[key]={src:standard.src,srcset:variants.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:variants.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:standard.width,height:standard.height,alt};
 console.log(key+': '+variants.avif.find(v=>v.width===800).bytes+' bytes at 800 px (AVIF)');
}
await writeFile('src/lib/data/hero-cutout-media.json',JSON.stringify(manifest,null,2)+'\n');
