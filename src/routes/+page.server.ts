import type { PageServerLoad } from './$types';
import type { ProductWithRelations } from '$lib/types';
import { fetchFromBackend } from '$lib/server/backend';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';

export interface HomePageData {
	featured : ProductWithRelations[] | null;
	offers   : ProductWithRelations[] | null;
}

export const load: PageServerLoad = async ({ isDataRequest }): Promise<HomePageData> => {
	// En navegación SPA del cliente, TanStack Query maneja la caché/skeletons sin bloquear la transición
	if ( isDataRequest ) {
		return {
			featured : null,
			offers   : null,
		};
	}

	const [ featuredRes, offersRes ] = await Promise.all( [
		fetchFromBackend<ProductWithRelations[]>({
			endpoint : EXTERNAL_ENDPOINT.PRODUCTS.FEATURED,
		}),
		fetchFromBackend<ProductWithRelations[]>({
			endpoint : EXTERNAL_ENDPOINT.PRODUCTS.OFFERS,
		}),
	] );

	return {
		featured : featuredRes.ok ? featuredRes.data : null,
		offers   : offersRes.ok ? offersRes.data : null,
	};
};
