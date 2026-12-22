// Operator-only export. Never expose this script as a public web endpoint.
import {readdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
const directory=process.env.LEAD_STORAGE_DIR||path.resolve('.data/enquiries');
const output=process.argv[2];
if(!output)throw new Error('Usage: node scripts/export-enquiries.mjs <private-output.csv>');
const columns=['leadId','createdAt','enquiryType','name','company','email','phone','productRequirement','quantity','budget','budgetRange','deliveryDate','deliveryCity','brandingRequirements','notes','status'];
const cell=value=>{let text=String(value??'');if(/^[=+@\-\t\r]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
const leads=[];
for(const file of await readdir(directory)){if(/^[a-f0-9]{64}\.json$/.test(file)){const record=JSON.parse(await readFile(path.join(directory,file),'utf8'));if(record.version===1)leads.push(record.lead);}}
leads.sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
await writeFile(output,[columns.map(cell).join(','),...leads.map(lead=>columns.map(name=>cell(lead[name])).join(','))].join('\r\n')+'\r\n',{flag:'wx',mode:0o600});
console.log('Exported '+leads.length+' enquiries. Keep the output private; contact data is included.');
