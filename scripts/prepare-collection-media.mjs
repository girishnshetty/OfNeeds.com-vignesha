import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const sources={
 'welcome-kit-starter':'Illustrative OfNeeds starter kit with a round-neck T-shirt, notebook, pen and welcome card',
 'welcome-kit-executive':'Illustrative OfNeeds executive kit with a collared polo, executive notebook, pen and sipper bottle',
 'formal-shirts':'Illustrative formal shirt styling with OfNeeds branding on the wearer’s left chest',
 'corporate-hoodies':'Illustrative grey pullover hoodie with OfNeeds branding on the wearer’s left chest',
 'corporate-uniforms':'Illustrative coordinated corporate uniforms with OfNeeds left-chest branding'
};
const output={};
for(const [key,alt] of Object.entries(sources)){
 const input=await readFile('static/collection-originals/'+key+'.png');const variants={webp:[],avif:[]};
 for(const width of [320,640,960])for(const format of ['webp','avif']){
  const {data,info}=await sharp(input).resize({width,withoutEnlargement:true}).toFormat(format,{quality:format==='avif'?60:80}).toBuffer({resolveWithObject:true});
  const src='/media/collection-'+key+'-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,data);variants[format].push({src,width:info.width,height:info.height,bytes:data.length});
 }
 const standard=variants.webp.at(-1);output[key]={src:standard.src,srcset:variants.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:variants.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:standard.width,height:standard.height,alt,position:'50% 50%',fit:'contain'};
 console.log(key+': '+variants.avif.find(v=>v.width===640).bytes+' AVIF bytes at 640px');
}
await writeFile('src/lib/data/collection-media.json',JSON.stringify(output,null,2)+'\n');
