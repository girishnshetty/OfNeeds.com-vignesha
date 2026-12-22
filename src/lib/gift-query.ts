// Lightweight contact prefill: importing this must not load the gift-card catalogue.
export function giftQueryPrefill(params:URLSearchParams):{requirement:string;quantity:string}{
 if(params.get('interest')!=='gift-cards')return{requirement:'',quantity:''};
 const requirement=params.get('giftBrief')||'';
 const quantity=Number(params.get('giftQuantity'));
 return{requirement:requirement.length<=2000?requirement:'',quantity:Number.isInteger(quantity)&&quantity>0&&quantity<=50000?String(quantity):''};
}
