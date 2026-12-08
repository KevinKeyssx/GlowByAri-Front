import type { VariantColorOption, VariantSizeOption } from '$lib/types';
import { clientEnv } from '$lib/config/client-env';
import { INTERNAL_ENDPOINT } from '$lib/utils/endpoints';

export const getVariantColors = async (): Promise<VariantColorOption[]> => {
	const url = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.VARIANTS.COLORS }`;
	const res = await fetch( url );

	if ( !res.ok ) {
		throw new Error( `Error fetching variant colors: ${ res.statusText }` );
	}

	return await res.json();
};

export const getVariantSizes = async (
	subcategorySlug?: string | null
): Promise<VariantSizeOption[]> => {
	const query = subcategorySlug
		? `?subcategorySlug=${ encodeURIComponent( subcategorySlug ) }`
		: '';
	const url = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.VARIANTS.SIZES }${ query }`;
	const res = await fetch( url );

	if ( !res.ok ) {
		throw new Error( `Error fetching variant sizes: ${ res.statusText }` );
	}

	return await res.json();
};
