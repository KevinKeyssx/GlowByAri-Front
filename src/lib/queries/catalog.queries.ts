import { createQuery, keepPreviousData } from '@tanstack/svelte-query';
import {
	DEFAULT_FILTERS,
	type CatalogFilters,
	type PaginatedProductsResponse,
	type ProductWithRelations,
} from '$lib/types';
import {
	getProducts,
	getProductBySlug,
	getFeaturedProducts,
	getOfferProducts,
} from '$lib/services/catalog.service';
import { queryKeys } from './keys';
import { STALE_TIME_MS } from '$lib/config/constants';

export const createCatalogQuery = (
	getFilters: () => CatalogFilters,
	getInitialData?: () => PaginatedProductsResponse | undefined,
	getEnabled?: () => boolean,
) =>
	createQuery( () => ({
		queryKey        : queryKeys.catalog.list( getFilters() ),
		queryFn         : () => getProducts( getFilters() ),
		initialData     : getInitialData?.(),
		enabled         : getEnabled ? getEnabled() : true,
		staleTime       : STALE_TIME_MS,
		placeholderData : keepPreviousData,
	}) );

export const createProductQuery = (
	getSlug: () => string,
	getInitialData?: () => ProductWithRelations | undefined,
) =>
	createQuery( () => ({
		queryKey    : queryKeys.catalog.detail( getSlug() ),
		queryFn     : () => getProductBySlug( getSlug() ),
		initialData : getInitialData?.(),
		staleTime   : STALE_TIME_MS,
	}) );

export const createRelatedProductsQuery = (
	getCategorySlug: () => string | undefined,
	getInitialData?: () => ProductWithRelations[] | undefined,
) =>
	createQuery( () => {
		const categorySlug: string | undefined = getCategorySlug();

		return {
			queryKey    : queryKeys.catalog.related( categorySlug ?? '' ),
			queryFn     : async (): Promise<ProductWithRelations[]> => {
				if ( !categorySlug ) {
					return [];
				}

				const res: PaginatedProductsResponse = await getProducts({
					...DEFAULT_FILTERS,
					categorySlug,
					pageSize : 4,
				});

				return res.products;
			},
			enabled     : Boolean( categorySlug ),
			initialData : getInitialData?.(),
			staleTime   : STALE_TIME_MS,
		};
	});

export const createFeaturedQuery = (
	getInitialData?: () => ProductWithRelations[] | undefined,
) =>
	createQuery( () => ({
		queryKey    : queryKeys.catalog.featured(),
		queryFn     : getFeaturedProducts,
		initialData : getInitialData?.(),
		staleTime   : STALE_TIME_MS * 2,
	}) );

export const createOffersQuery = (
	getInitialData?: () => ProductWithRelations[] | undefined,
) =>
	createQuery( () => ({
		queryKey    : queryKeys.catalog.offers(),
		queryFn     : getOfferProducts,
		initialData : getInitialData?.(),
		staleTime   : STALE_TIME_MS * 2,
	}) );
