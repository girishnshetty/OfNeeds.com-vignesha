import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,writeFile,rm,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {loadTypescript} from './helpers/load-typescript.mjs';
const {leadStorageDirectory,storeLead}=await loadTypescript('src/lib/server/lead-store.ts');
const key='a'.repeat(64),fingerprint='b'.repeat(64);
const lead={leadId:crypto.randomUUID(),createdAt:new Date().toISOString(),name:'Storage Test',company:'QA Company',email:'storage@example.test',phone:'9000000000',productRequirement:'Test notebooks',quantity:50,budget:600,deliveryDate:null,deliveryCity:'Bengaluru',notes:'Synthetic test',source:'/contact',status:'new',enquiryType:'buyer'};
async function temporary(fn){await mkdir('.data',{recursive:true});const dir=await mkdtemp(path.resolve('.data','unit-'));try{await fn(dir);}finally{assert.ok(dir.startsWith(path.resolve('.data')+path.sep));await rm(dir,{recursive:true,force:true});}}
test('production storage requires configuration and rejects web-served directories',()=>{
 assert.equal(leadStorageDirectory(undefined,false),null);
 assert.equal(leadStorageDirectory(undefined,true),path.resolve('.data/enquiries'));
 for(const name of ['static/leads','public/leads','build/leads','src/leads','.tmp/leads','.'])assert.throws(()=>leadStorageDirectory(path.resolve(name),false),/UNSAFE_LEAD_STORAGE/);
});
test('saved enquiries survive repeated calls and refuse conflicting retries',()=>temporary(async dir=>{
 const saved=await storeLead(dir,key,fingerprint,lead);assert.equal(saved.leadId,lead.leadId);
 const replay=await storeLead(dir,key,fingerprint,{...lead,leadId:crypto.randomUUID()});assert.equal(replay.leadId,lead.leadId);
 const disk=JSON.parse(await readFile(path.join(dir,key+'.json'),'utf8'));assert.deepEqual(disk.lead,lead);
 await assert.rejects(()=>storeLead(dir,key,'c'.repeat(64),{...lead,notes:'Changed'}),/KEY_REUSED/);
 assert.deepEqual(await readdir(dir),[key+'.json']);
}));
test('concurrent publications create one complete durable enquiry',()=>temporary(async dir=>{
 const receipts=await Promise.all(Array.from({length:12},()=>storeLead(dir,key,fingerprint,{...lead,leadId:crypto.randomUUID()})));
 assert.equal(new Set(receipts.map(r=>r.leadId)).size,1);assert.equal((await readdir(dir)).length,1);
}));
test('invalid keys and filesystem failures do not report a stored enquiry',()=>temporary(async dir=>{
 await assert.rejects(()=>storeLead(dir,'../unsafe',fingerprint,lead),/INVALID_STORAGE_KEY/);
 const file=path.join(dir,'not-a-directory');await writeFile(file,'test');
 await assert.rejects(()=>storeLead(file,key,fingerprint,lead));assert.deepEqual(await readdir(dir),['not-a-directory']);
}));
