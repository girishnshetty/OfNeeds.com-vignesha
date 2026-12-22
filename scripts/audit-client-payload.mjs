import fs from 'node:fs';
import path from 'node:path';
import {gzipSync} from 'node:zlib';
const label=process.argv[2]||'current';
const root='.svelte-kit/output/client';
const manifest=JSON.parse(fs.readFileSync(root+'/.vite/manifest.json','utf8'));
const nodeKey=id=>Object.keys(manifest).find(k=>k.endsWith('/nodes/'+id+'.js'));
const entryKeys=Object.keys(manifest).filter(k=>manifest[k].isEntry&&manifest[k].file.includes('/entry/'));
function closure(keys,found=new Set()){for(const key of keys){if(!key||found.has(key))continue;found.add(key);closure(manifest[key]?.imports||[],found);}return found;}
const pages={home:2,contact:5,products:9};
const result={label,note:'Build-manifest transfer estimates, not Lighthouse scores or measured Core Web Vitals.',pages:{}};
for(const [name,id] of Object.entries(pages)){
 const keys=closure([...entryKeys,nodeKey(0),nodeKey(id)]);
 const files=[...new Set([...keys].flatMap(k=>[manifest[k]?.file,...(manifest[k]?.css||[])]).filter(Boolean))];
 const assets=files.map(file=>{const data=fs.readFileSync(path.join(root,file));return{file,bytes:data.length,gzipBytes:gzipSync(data).length};});
 result.pages[name]={jsBytes:assets.filter(a=>a.file.endsWith('.js')).reduce((sum,a)=>sum+a.bytes,0),cssBytes:assets.filter(a=>a.file.endsWith('.css')).reduce((sum,a)=>sum+a.bytes,0),gzipBytes:assets.reduce((sum,a)=>sum+a.gzipBytes,0),files:assets};
}
const output='../outputs/ofneeds-client-payload-'+label+'.json';fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(Object.fromEntries(Object.entries(result.pages).map(([name,p])=>[name,{jsBytes:p.jsBytes,cssBytes:p.cssBytes,gzipBytes:p.gzipBytes}]))));
