import {createRequire} from 'node:module';
import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const sharp=createRequire(import.meta.url)(process.argv[2]||'sharp');
const prompts=JSON.parse(await readFile('../outputs/ofneeds-occasion-image-prompts.json','utf8'));
const details=[
 ['onboarding','Employee Onboarding','Make the first day feel personal.','/employee-welcome-kits-bangalore','Black branded T-shirt, navy notebook, pen and welcome card'],
 ['recognition','Employee Recognition','Recognize the people behind it all.','/employee-recognition-gifts','Matching navy and ivory gift box, notebook and mug'],
 ['clients','Client Appreciation','A gesture that means business.','/corporate-gifts-for-clients','Black and gold executive gift hamper with notebook, flask and desk accessories'],
 ['diwali','Diwali Gifting','A thoughtful festive thank you.','/diwali-corporate-gifts','Navy festive gift box with sweets, nuts, gold ribbon and brass diya'],
 ['new-year','New Year Gifting','Start the next chapter together.','/new-year-corporate-gifts','New Year desk gift ideas with diary, steel bottle, headphones, charging stand and pen'],
 ['events','Corporate Events','Bring your team and brand together.','/event-merchandise','Blush and sage event gift kit with notebook, tumbler and accessories'],
 ['conferences','Conferences','Leave a useful, lasting impression.','/event-merchandise','Conference delegate kit with folded white polo, bottle, mug, notebook and pen'],
 ['promotions','Promotional Campaigns','Put your identity into everyday life.','/branded-merchandise','Reusable canvas tote, kraft notebook, navy tumbler, pen and cork coaster']
];
await mkdir('assets/occasion-originals',{recursive:true});
const manifest=[];
for(const [id,label,description,href,alt] of details){
 const job=prompts.images.find(item=>item.id===id);
 const source='assets/occasion-originals/'+id+'-v2.png';
 // Masters stay outside static so deployments contain only optimized variants.
 if(process.argv.includes('--refresh-sources'))await copyFile(job.generatedSource,source);
 const framed=await sharp(source).resize({width:1200,height:900,fit:'contain',background:'#f7f0e6'}).png().toBuffer();
 const formats={webp:[],avif:[]};
 for(const width of [360,640,960])for(const format of ['webp','avif']){
  const image=await sharp(framed).resize({width}).toFormat(format,{quality:format==='avif'?63:84}).toBuffer();
  const url='/media/occasion-'+id+'-'+width+'.'+createHash('sha256').update(image).digest('hex').slice(0,12)+'.'+format;
  await writeFile('static'+url,image);formats[format].push({url,width});
 }
 manifest.push({id,label,description,href,photo:{src:formats.webp.at(-1).url,srcset:formats.webp.map(v=>v.url+' '+v.width+'w').join(', '),avifSrcset:formats.avif.map(v=>v.url+' '+v.width+'w').join(', '),width:1200,height:900,alt:'Illustrative OfNeeds gifting mockup: '+alt.toLowerCase()}});
 console.log(id+' ready');
}
await writeFile('src/lib/data/occasion-cards.json',JSON.stringify(manifest,null,2)+'\n');
