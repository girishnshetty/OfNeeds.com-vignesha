// Synthetic local receipt test. No CRM, Tally or WhatsApp messages are sent.
import assert from 'node:assert/strict';
import {mkdir,mkdtemp,readdir,readFile,rm} from 'node:fs/promises';
import path from 'node:path';
import {createServer} from 'vite';
await mkdir('.data',{recursive:true});
const directory=await mkdtemp(path.resolve('.data','integration-'));
const previous={url:process.env.LEAD_WEBHOOK_URL,dir:process.env.LEAD_STORAGE_DIR};
process.env.LEAD_WEBHOOK_URL='';process.env.LEAD_STORAGE_DIR=directory;
const server=await createServer({server:{host:'127.0.0.1',port:5182,strictPort:true},logLevel:'error'});
const base='http://127.0.0.1:5182';
const fields={name:'Test Buyer',company:'Synthetic QA',email:'test@example.test',phone:'9000000000',productRequirement:'White polos with left-chest branding',quantity:'75',budget:'900',budgetRange:'₹500–₹1,000',deliveryCity:'Nagarabhavi, Bengaluru',brandingRequirements:'Navy/gold logo',selectedProducts:JSON.stringify([{id:'t-shirts',quantity:75}]),submissionKey:crypto.randomUUID(),source:'/contact'};
async function submit(changes={}){return (await fetch(base+'/contact?/quote',{method:'POST',headers:{Origin:base,Accept:'application/json','Content-Type':'application/x-www-form-urlencoded','x-sveltekit-action':'true'},body:new URLSearchParams({...fields,...changes})})).json();}
try{
 await server.listen();
 const html=await(await fetch(base+'/contact')).text();assert.ok(html.includes('Request My Corporate Quote'));
 const first=await submit();assert.equal(first.type,'success');
 const files=await readdir(directory);assert.equal(files.length,1);
 const stored=JSON.parse(await readFile(path.join(directory,files[0]),'utf8')).lead;
 assert.equal(stored.quantity,75);assert.equal(stored.selectedProducts[0].quantity,75);assert.equal(stored.brandingRequirements,'Navy/gold logo');assert.equal(stored.budgetRange,'₹500–₹1,000');assert.match(stored.productRequirement,/T-Shirts — 75 units/);
 assert.deepEqual(await submit(),first);assert.equal((await readdir(directory)).length,1);
 assert.equal((await submit({notes:'Changed'})).status,409);
 assert.equal((await submit({email:'invalid',submissionKey:crypto.randomUUID()})).status,400);
 assert.equal((await submit({website:'spam',submissionKey:crypto.randomUUID()})).status,400);
 const privatePath='/.data/'+path.basename(directory)+'/'+files[0];
 assert.equal((await fetch(base+privatePath)).status,403,'Private enquiry files must not be served by Vite');
 const absolutePath='/@fs/'+path.join(directory,files[0]).replaceAll('\\','/');
 assert.equal((await fetch(base+absolutePath)).status,403,'Absolute filesystem URLs must also be denied');
 assert.equal((await readdir(directory)).length,1);
 console.log('PASS: actual private receipt, selected products, retry deduplication, conflict, invalid input, honeypot and HTTP privacy checks.');
}finally{
 await server.close();
 if(previous.url===undefined)delete process.env.LEAD_WEBHOOK_URL;else process.env.LEAD_WEBHOOK_URL=previous.url;
 if(previous.dir===undefined)delete process.env.LEAD_STORAGE_DIR;else process.env.LEAD_STORAGE_DIR=previous.dir;
 assert.ok(directory.startsWith(path.resolve('.data')+path.sep));await rm(directory,{recursive:true,force:true});
}
