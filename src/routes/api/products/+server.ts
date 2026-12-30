import type { RequestHandler } from './$types';
import {
	pickAllowedSearchParams,
	proxyToBackend,
} from '$lib/server/api-proxy';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';

const ALLOWED_PRODUCT_QUERY_KEYS: readonly string[] = [
	'query',
	'categorySlug',
	'subcategorySlug',
	'genders',
	'brandSlugs',
	'colorFamilies',
	'sizes',
	'priceMin',
	'priceMax',
	'attributes',
	'onlyOnSale',
	'onlyInStock',
	'sort',
	'page',
	'pageSize',
];

export const GET: RequestHandler = async ({ url }): Promise<Response> => {
	const safeParams: URLSearchParams = pickAllowedSearchParams(
		url.searchParams,
		ALLOWED_PRODUCT_QUERY_KEYS,
		{ maxPageSize : 120 },
	);

	return await proxyToBackend({
		endpoint     : EXTERNAL_ENDPOINT.PRODUCTS.LIST,
		method       : 'GET',
		searchParams : safeParams,
	});
};