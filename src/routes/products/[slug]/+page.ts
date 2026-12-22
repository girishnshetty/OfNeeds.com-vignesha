import { error } from '@sveltejs/kit';
import { productFor, productSelections } from '$lib/data/products';
import type { PageLoad } from './$types';
export const load: PageLoad = ({ params }) => {
	const product = productFor(params.slug);
	if (!product) error(404, 'This product selection was not found.');
	const others = productSelections.filter(item=>item.id!==product.id);
	return { product, related: [...others.filter(item=>item.category===product.category), ...others.filter(item=>item.category!==product.category)].slice(0,4) };
};
