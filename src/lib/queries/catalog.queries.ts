import { createQuery, keepPreviousData } from '@tanstack/svelte-query';
import type {
	CatalogFilters,
	PaginatedProductsResponse,
	ProductWithRelations,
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
) =>
	createQuery( () => ({
		queryKey        : queryKeys.catalog.list( getFilters() ),
		queryFn         : () => getProducts( getFilters() ),
		initialData     : getInitialData?.(),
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
