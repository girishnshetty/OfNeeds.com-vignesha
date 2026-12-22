export function kitQueryPrefill(params:URLSearchParams){
 if(!['custom-kit','gifting-plan'].includes(params.get('interest')||''))return {requirement:'',quantity:'',budget:'',deliveryDate:'',deliveryCity:''};
 const requirement=(params.get('kitBrief')||'').slice(0,1500);
 const quantity=params.get('kitQuantity')||requirement.match(/^Recipients: (\d+)$/m)?.[1]||'';
 const budget=params.get('kitBudget')||requirement.match(/^Budget per recipient: INR (\d+(?:\.\d+)?)$/m)?.[1]||'';
 const date=params.get('kitDate')||requirement.match(/^Requested date: (\d{4}-\d{2}-\d{2})$/m)?.[1]||'';
 const city=params.get('kitCity')||requirement.match(/^Delivery city: (.+)$/m)?.[1]||'';
 return {requirement,quantity:/^\d+$/.test(quantity)&&Number(quantity)>0&&Number(quantity)<=1000000?quantity:'',budget:/^\d+(?:\.\d+)?$/.test(budget)&&Number(budget)<=100000000?budget:'',deliveryDate:/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date?date:'',deliveryCity:city==='To discuss'?'':city.slice(0,100)};
}
