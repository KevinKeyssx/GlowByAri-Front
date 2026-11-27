import type { AttributeDefinitionWithOptions } from '$lib/types';
import { clientEnv } from '$lib/config/client-env';
import { INTERNAL_ENDPOINT } from '$lib/utils/endpoints';

export const getAttributeDefinitions = async (): Promise<AttributeDefinitionWithOptions[]> => {
	const url = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.ATTRIBUTES.LIST }`;
	const res = await fetch( url );

	if ( !res.ok ) {
		throw new Error( `Error fetching attribute definitions: ${ res.statusText }` );
	}

	return await res.json();
};
