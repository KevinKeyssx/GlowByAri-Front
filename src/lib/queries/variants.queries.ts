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

export const createSizesQuery = ( getSubcategorySlug?: () => string | null ) =>
	createQuery( () => {
		const subcategorySlug: string | null = getSubcategorySlug ? getSubcategorySlug() : null;

		return {
			queryKey  : queryKeys.variants.sizes( subcategorySlug ),
			queryFn   : (): Promise<import('$lib/types').VariantSizeOption[]> => getVariantSizes( subcategorySlug ),
			staleTime : STALE_TIME_MS * 4,
		};
	} );
