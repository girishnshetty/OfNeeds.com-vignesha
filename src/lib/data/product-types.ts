import { products as originalProducts } from './legacy';
import type { Photography } from './photography';
import catalogueMedia from './catalogue-media.json';
import brandedMedia from './branded-product-media.json';
export type Product = {
	id: string;
	slug: string;
	category: string;
	categoryHref: string;
	kind: 'selection' | 'package';
	price: number | null;
	priceVerified: boolean;
	inclusions?: string[];
	sku?: string;
	model?: string;
	gsm?: number;
	sizeChart?: { size: string; measurement: string }[];
	catalogueSource?: { id: string; title: string };
	faqs?: { question: string; answer: string }[];
	moq?: number;
	material?: string;
	colours?: string[];
	dimensions?: string;
	brandingMethods?: string[];
	brand?: string;
	sizes?: string[];
	fabric?: string;
	leadTime?: string;
	gallery?: Photography[];
	name: string;
	image: string;
	description: string;
	href: string;
	photo: Photography;
};
const productRoutes = [
	'customized-t-shirts',
	'corporate-diaries',
	'event-merchandise',
	'corporate-trophies',
	'corporate-drinkware',
	'customized-jackets',
	'eco-friendly-corporate-gifts',
	'corporate-backpacks'
];
export const products: Product[] = originalProducts.map((product, i) => {
	const slug = ['t-shirts', 'notebooks', 'caps', 'trophies', 'steel-sipper-bottle', 'jackets', 'reusable-tote-bag', 'backpacks'][i];
	const original = catalogueMedia[slug==='t-shirts'?'polo-hero':slug as keyof typeof catalogueMedia];
	const photo = {...(brandedMedia[slug as keyof typeof brandedMedia]??original),fit:'contain' as const};
	const gallery: Photography[] = [photo, {...original,fit:'contain' as const}];
	return { ...product, gallery, id: slug, slug, category: ['Corporate Apparel', 'Notebooks & Stationery', 'Event Merchandise', 'Awards & Trophies', 'Drinkware', 'Corporate Apparel', 'Eco-Friendly Gifts', 'Backpacks & Travel'][i], categoryHref: '/' + productRoutes[i], kind: 'selection', price: null, priceVerified: false, image: photo.src, photo, href: '/products/' + slug };
});
