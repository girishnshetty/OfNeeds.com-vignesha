import {mkdir,open,link,readFile,unlink,realpath} from 'node:fs/promises';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
import type {Lead} from './leads';

// Production requires an explicitly configured persistent volume; never use /tmp.
export function leadStorageDirectory(configured:string|undefined,development:boolean,root=process.cwd()){
 const directory=configured?.trim()?path.resolve(configured.trim()):development?path.resolve(root,'.data','enquiries'):null;
 if(!directory)return null;
 const relative=path.relative(root,directory);
 if(!relative||(!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative)&&relative.split(path.sep)[0]!=='.data'))throw new Error('UNSAFE_LEAD_STORAGE');
 return directory;
}
type Stored={version:1;fingerprint:string;lead:Lead};
export async function storeLead(directory:string,key:string,fingerprint:string,lead:Lead):Promise<Lead>{
 if(!/^[a-f0-9]{64}$/.test(key)||!/^[a-f0-9]{64}$/.test(fingerprint))throw new Error('INVALID_STORAGE_KEY');
 await mkdir(directory,{recursive:true,mode:0o700});
 // Refuse a symlinked directory into a web-served tree.
 const resolved=await realpath(directory);
 leadStorageDirectory(resolved,false);
 const destination=path.join(resolved,key+'.json');
 const existing=async()=>{const record:Stored=JSON.parse(await readFile(destination,'utf8'));if(record.version!==1||record.fingerprint!==fingerprint)throw new Error('KEY_REUSED');return record.lead;};
 try{return await existing();}catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;}
 const temporary=path.join(resolved,'.'+randomUUID()+'.tmp');
 try{
  const handle=await open(temporary,'wx',0o600);
  try{await handle.writeFile(JSON.stringify({version:1,fingerprint,lead} satisfies Stored)+'\n');await handle.sync();}finally{await handle.close();}
  // Hard-link publication is atomic and refuses replacement, including concurrent processes.
  try{await link(temporary,destination);}catch(error){if((error as NodeJS.ErrnoException).code==='EEXIST')return await existing();throw error;}
  return lead;
 }finally{await unlink(temporary).catch(()=>{});}
}
