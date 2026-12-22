import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const sources=[
 {id:'amazon',name:'Amazon',source:'assets/client-logo-originals/amazon.png',download:'../work/client-original-amazon.png',sourcePage:'https://press.aboutamazon.com/logos',assetUrl:'https://assets.aboutamazon.com/2e/d7/ac71f1f344c39f8949f48fc89e71/amazon-logo-squid-ink-smile-orange.png'},
 {id:'antstack',name:'AntStack',source:'assets/client-logo-originals/antstack.png',download:'../work/client-original-antstack.png',sourcePage:'https://github.com/antstackio',assetUrl:'https://avatars.githubusercontent.com/u/54535378?v=4&s=1024',caption:'AntStack'},
 {id:'infor',name:'Infor',source:'assets/client-logo-originals/infor.svg',download:'../work/client-vector-infor.svg',sourcePage:'https://www.infor.com/',assetUrl:'Original header SVG, viewBox 0 0 83 32',note:'Original vector outlines, using red from the supplied Infor brand reference.'},
 {id:'sri-value-tech',name:'Sri Value Tech',source:'static/company-logos/sri-value-tech.png',sourcePage:null,note:'Retained supplied original; sufficient native pixels for the display size.'},
 {id:'valzy',name:'Valzy',source:'static/company-logos/valzy.png',sourcePage:'https://www.valzy.in/',note:'Retained supplied original full wordmark; sufficient native pixels for the display size.'},
 {id:'avo',name:'AVO Automation',source:'assets/client-logo-originals/avo.png',download:'../work/client-original-avo.png',sourcePage:'https://avoautomation.com/',assetUrl:'https://avoautomation.com/hubfs/Website%20images/avo-automation-logo.png'},
 {id:'socure',name:'Socure',source:'assets/client-logo-originals/socure.svg',download:'../work/client-vector-socure.svg',sourcePage:'https://www.socure.com/',assetUrl:'Original header SVG, viewBox 0 0 109 28',note:'Original vector outlines and orange mark; reversed white wordmark uses navy sampled from the supplied brand reference for the light background.'},
 {id:'wheels-box',name:'Wheels Box',source:'static/company-logos/icon-192.png',sourcePage:null,note:'Retained supplied high-resolution brand mark; no replacement with an unverified similarly named company.'}
];
await mkdir('assets/client-logo-originals',{recursive:true});await mkdir('static/client-logos',{recursive:true});
const output=[];
for(const item of sources){
 if(item.download){try{await readFile(item.source);}catch{await copyFile(item.download,item.source);}}
 const input=await readFile(item.source);const metadata=await sharp(input).metadata();
 if(item.source.endsWith('.svg')){
  const src='/client-logos/'+item.id+'.'+createHash('sha256').update(input).digest('hex').slice(0,12)+'.svg';
  await writeFile('static'+src,input);
  output.push({id:item.id,name:item.name,caption:item.caption??null,src,srcset:'',width:metadata.width,height:metadata.height,alt:item.name+' logo',sourcePage:item.sourcePage,note:item.note,originalWidth:metadata.width,originalHeight:metadata.height});
  console.log(item.id+': scalable original vector');continue;
 }
 // AntStack's avatar includes a white tile inside its transparent canvas.
 // Flatten that empty canvas before trimming so the mark fills its frame.
 const prepared=item.id==='antstack'?await sharp(input).flatten({background:'#fff'}).png().toBuffer():input;
 const trimmed=await sharp(prepared).rotate().trim({threshold:10}).png().toBuffer();
 const variants=[];const widths=new Set();
 for(const width of [240,480,800]){
  const {data,info}=await sharp(trimmed).resize({width,height:Math.round(width/2),fit:'inside',withoutEnlargement:true}).webp({lossless:true,effort:6}).toBuffer({resolveWithObject:true});
  if(widths.has(info.width))continue;widths.add(info.width);
  const src='/client-logos/'+item.id+'-'+info.width+'.'+createHash('sha256').update(data).digest('hex').slice(0,12)+'.webp';
  await writeFile('static'+src,data);variants.push({src,width:info.width,height:info.height});
 }
 const best=variants.at(-1);
 output.push({id:item.id,name:item.name,caption:item.caption??null,src:best.src,srcset:variants.map(v=>v.src+' '+v.width+'w').join(', '),width:best.width,height:best.height,alt:item.name+' logo',sourcePage:item.sourcePage,note:item.note??'Fetched original brand artwork',originalWidth:metadata.width,originalHeight:metadata.height});
 console.log(item.id+': source '+metadata.width+'x'+metadata.height+'; display asset '+best.width+'x'+best.height);
}
await writeFile('src/lib/data/client-logos.json',JSON.stringify(output,null,2)+'\n');
await writeFile('assets/client-logo-originals/SOURCES.json',JSON.stringify(sources.map(({download,...item})=>item),null,2)+'\n');
