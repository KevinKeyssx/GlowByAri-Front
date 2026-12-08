import type { PageServerLoad } from './$types';
import type {
	CatalogFilters,
	PaginatedProductsResponse,
} from '$lib/types';
import { fetchFromBackend } from '$lib/server/backend';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';
import {
	parseFilters,
	serializeApiFilters,
} from '$lib/utils/filters';

export interface CatalogPageData {
	initialCatalog : PaginatedProductsResponse | null;
	initialFilters : CatalogFilters;
	hasQueryParams : boolean;
}

export const load: PageServerLoad = async ({ url, isDataRequest }): Promise<CatalogPageData> => {
	const initialFilters: CatalogFilters = parseFilters( url.searchParams );
	const hasQueryParams: boolean        = Array.from( url.searchParams.keys() ).length > 0;

	// En navegación SPA del cliente, TanStack Query maneja la caché/skeletons sin bloquear el cambio de ruta
	if ( isDataRequest ) {
		return {
			initialCatalog : null,
			initialFilters,
			hasQueryParams,
		};
	}

	const catalogRes = await fetchFromBackend<PaginatedProductsResponse>({
		endpoint     : EXTERNAL_ENDPOINT.PRODUCTS.LIST,
		searchParams : serializeApiFilters( initialFilters ),
	});

	return {
		initialCatalog : catalogRes.ok ? catalogRes.data : null,
		initialFilters,
		hasQueryParams,
	};
};
