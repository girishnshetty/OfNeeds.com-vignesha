export const campaignKeys=['utm_source','utm_medium','utm_campaign'] as const;
export function cleanCampaign(input:unknown):Record<string,string>{
 if(!input||typeof input!=='object'||Array.isArray(input))return {};
 const values=input as Record<string,unknown>;
 return Object.fromEntries(campaignKeys.flatMap(key=>typeof values[key]==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(values[key] as string)?[[key,values[key] as string]]:[]));
}
export function campaignFromParams(params:URLSearchParams){return cleanCampaign(Object.fromEntries(campaignKeys.map(key=>[key,params.get(key)])));}
export function savedCampaign(){try{return cleanCampaign(JSON.parse(sessionStorage.getItem('ofneeds-campaign-v1')||'{}'));}catch{return {};}}
