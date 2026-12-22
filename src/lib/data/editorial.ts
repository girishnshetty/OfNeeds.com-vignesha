export type CaseStudy = {
	slug: string;
	client: string;
	requirement: string;
	products: string[];
	quantity: string;
	branding: string;
	timeline: string;
	deliveryLocation: string;
	images: { src: string; alt: string }[];
	outcome: string;
	published: boolean;
	projectType?: string;
};
export type Brand = {
	slug: string;
	name: string;
	description: string;
	logo?: string;
	logoDark?: boolean;
	products: string[];
	verified: boolean;
};
// Publish project records only with supporting details. Apparel range confirmed by the owner
// on 13 December 2026; this does not assert an authorized dealership or stocked models.
export const caseStudies: CaseStudy[] = [];
export const brands: Brand[] = [
 ['puma','Puma'],['adidas','Adidas'],['reebok','Reebok'],['us-polo-assn','U.S. Polo Assn.'],
 ['van-heusen','Van Heusen'],['monte-carlo','Monte Carlo'],['rare-rabbit','Rare Rabbit'],
 ['hrx','HRX'],['toburo','Toburo'],['1905','1905'],['alcis','Alcis'],['marks-and-spencer','M&S'],['scott','Scott'],['snitch','Snitch']
].map(([slug,name])=>({slug,name,logo:'/apparel-brand-logos/'+slug+'.png',logoDark:slug==='hrx'||slug==='1905',verified:true,products:[],description:'Discuss '+name+' apparel for your corporate requirement. Specific models, sourcing, customization and availability are confirmed in your quotation.'}));
