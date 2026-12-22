import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const {images}=JSON.parse(await readFile('../outputs/ofneeds-product-branding-prompts.json','utf8'));
const names={'t-shirts':'navy polo T-shirt with left-chest embroidery','notebooks':'black clasp notebook with a branded front cover','caps':'black cap with a front-crown embroidered badge','trophies':'three glass star awards with branded imprints','steel-sipper-bottle':'paired black and white sipper bottles with OfNeeds branding','jackets':'black jacket with left-chest embroidery','reusable-tote-bag':'natural canvas tote with a centered OfNeeds print','backpacks':'black backpack with a branded front pocket'};
await mkdir('assets/branded-product-originals',{recursive:true});await mkdir('static/media',{recursive:true});
const output={};
for(const image of images){
 try{await readFile(image.workspaceSource);}catch{await copyFile(image.generatedSource,image.workspaceSource);}
 const frame=await sharp(image.workspaceSource).resize({width:1200,height:900,fit:'contain',background:'#f3f5f4'}).png().toBuffer();
 const formats={webp:[],avif:[]};
 for(const width of [320,640,960])for(const format of ['webp','avif']){
  const {data,info}=await sharp(frame).resize({width}).toFormat(format,{quality:format==='avif'?67:86}).toBuffer({resolveWithObject:true});
  const src='/media/branded-product-'+image.id+'-'+width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+src,data);formats[format].push({src,width:info.width,height:info.height});
 }
 const best=formats.webp.at(-1);
 output[image.id]={src:best.src,srcset:formats.webp.map(v=>v.src+' '+v.width+'w').join(', '),avifSrcset:formats.avif.map(v=>v.src+' '+v.width+'w').join(', '),width:best.width,height:best.height,alt:'Illustrative OfNeeds branding mockup: '+names[image.id],fit:'contain',position:'50% 50%'};
 console.log(image.id+' branded mockup ready');
}
await writeFile('src/lib/data/branded-product-media.json',JSON.stringify(output,null,2)+'\n');
