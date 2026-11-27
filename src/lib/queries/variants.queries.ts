import { createQuery } from '@tanstack/svelte-query';
import { getVariantColors, getVariantSizes } from '$lib/services/variants.service';
import { queryKeys } from './keys';
import { STALE_TIME_MS } from '$lib/config/constants';

export const createColorsQuery = () =>
	createQuery( () => ({
		queryKey  : queryKeys.variants.colors(),
		queryFn   : getVariantColors,
		staleTime : STALE_TIME_MS * 4,
	}) );

export const createSizesQuery = () =>
	createQuery( () => ({
		queryKey  : queryKeys.variants.sizes(),
		queryFn   : getVariantSizes,
		staleTime : STALE_TIME_MS * 4,
	}) );
