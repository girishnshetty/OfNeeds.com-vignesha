import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const {images}=JSON.parse(await readFile('../outputs/ofneeds-kit-carousel-image-prompts.json','utf8'));
await mkdir('assets/kit-carousel-originals',{recursive:true});
const manifest={};
for(const image of images){
 await copyFile(image.generatedSource,image.workspaceSource);
 const frame=await sharp(image.workspaceSource).resize({width:1200,height:800,fit:'contain',background:image.id==='welcome-kit-1'?'#f5e9da':'#dce9f4'}).png().toBuffer();
 const formats={webp:[],avif:[]};
 for(const width of [400,800,1200])for(const format of ['webp','avif']){
  const data=await sharp(frame).resize({width}).toFormat(format,{quality:format==='avif'?64:84}).toBuffer();
  const src='/media/kit-carousel-'+image.id+'-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,data);formats[format].push({src,width});
 }
 manifest[image.id]={src:formats.webp.at(-1).src,srcset:formats.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:formats.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:1200,height:800,alt:image.id==='welcome-kit-1'?'Illustrative OfNeeds ₹599 starter kit: black T-shirt, navy notebook, pen and welcome card':'Illustrative OfNeeds ₹1,099 essential kit: navy polo, tan executive notebook, pen and black sipper bottle'};
 console.log(image.id+' ready');
}
await writeFile('src/lib/data/kit-carousel-media.json',JSON.stringify(manifest,null,2)+'\n');
