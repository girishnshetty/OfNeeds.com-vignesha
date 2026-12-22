import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const input=await readFile('static/hero-carousel/apparel-models-white-jeans-v2.png');const variants={webp:[],avif:[]};
for(const width of [360,640,960])for(const format of ['webp','avif']){const {data,info}=await sharp(input).resize({width}).toFormat(format,{quality:format==='avif'?62:82}).toBuffer({resolveWithObject:true});const src='/media/apparel-models-branded-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;await writeFile('static'+src,data);variants[format].push({src,width:info.width,height:info.height,bytes:data.length});}
const standard=variants.webp.at(-1);await writeFile('src/lib/data/hero-model-media.json',JSON.stringify({src:standard.src,srcset:variants.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:variants.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:standard.width,height:standard.height,alt:'Illustrative models in blue jeans: man wearing a white polo and woman wearing a black jacket, both with OfNeeds left-chest branding'},null,2)+'\n');
console.log(JSON.stringify(variants));
