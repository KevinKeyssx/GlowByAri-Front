import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	DEFAULT_FILTERS,
	type PaginatedProductsResponse,
	type ProductWithRelations,
} from '$lib/types';
import { fetchFromBackend } from '$lib/server/backend';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';
import { serializeApiFilters } from '$lib/utils/filters';

export interface ProductDetailPageData {
	product         : ProductWithRelations | null;
	relatedProducts : ProductWithRelations[];
}

export const load: PageServerLoad = async ({ params, isDataRequest }): Promise<ProductDetailPageData> => {
	// En navegación SPA del cliente, TanStack Query muestra el skeleton inmediato o sirve desde caché
	if ( isDataRequest ) {
		return {
			product         : null,
			relatedProducts : [],
		};
	}

	const productRes = await fetchFromBackend<ProductWithRelations>({
		endpoint : EXTERNAL_ENDPOINT.PRODUCTS.DETAIL( params.slug ),
	});

	if ( productRes.status === 404 ) {
		error( 404, 'Producto no encontrado' );
	}

	const product: ProductWithRelations | null = productRes.ok ? productRes.data : null;

	if ( !product ) {
		return {
			product         : null,
			relatedProducts : [],
		};
	}

	let relatedProducts: ProductWithRelations[] = [];

	if ( product.category?.slug ) {
		const relatedRes = await fetchFromBackend<PaginatedProductsResponse>({
			endpoint     : EXTERNAL_ENDPOINT.PRODUCTS.LIST,
			searchParams : serializeApiFilters({
				...DEFAULT_FILTERS,
				categorySlug : product.category.slug,
				pageSize     : 8,
			}),
		});

		if ( relatedRes.ok && relatedRes.data ) {
			relatedProducts = relatedRes.data.products;
		}
	}

	return {
		product,
		relatedProducts,
	};
};
