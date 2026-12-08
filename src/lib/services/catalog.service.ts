import type {
    CatalogFilters,
    PaginatedProductsResponse,
    ProductWithRelations
}                               from '$lib/types';
import { clientEnv }            from '$lib/config/client-env';
import { INTERNAL_ENDPOINT }    from '$lib/utils/endpoints';
import { serializeApiFilters }  from '$lib/utils/filters';


export const getProducts = async ( filters: CatalogFilters ): Promise<PaginatedProductsResponse> => {
	const searchParams  = serializeApiFilters( filters );
	const url           = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.PRODUCTS.LIST }?${ searchParams.toString() }`;
	const res           = await fetch( url );

	if ( !res.ok ) {
		throw new Error( `Error fetching products: ${ res.statusText }` );
	}

	return await res.json();
};


export const getProductBySlug = async ( slug: string ): Promise<ProductWithRelations | null> => {
	const url = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.PRODUCTS.DETAIL( slug ) }`;
	const res = await fetch( url );

	if ( res.status === 404 ) {
		return null;
	}

	if ( !res.ok ) {
		throw new Error( `Error fetching product '${ slug }': ${ res.statusText }` );
	}

	return await res.json();
};


export const getFeaturedProducts = async (): Promise<ProductWithRelations[]> => {
	const url = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.PRODUCTS.FEATURED }`;
	const res = await fetch( url );

	if ( !res.ok ) {
		throw new Error( `Error fetching featured products: ${ res.statusText }` );
	}

	return await res.json();
};


export const getOfferProducts = async (): Promise<ProductWithRelations[]> => {
	const url = `${ clientEnv.PUBLIC_API_BASE }/${ INTERNAL_ENDPOINT.PRODUCTS.OFFERS }`;
	const res = await fetch( url );

	if ( !res.ok ) {
		throw new Error( `Error fetching offer products: ${ res.statusText }` );
	}

	return await res.json();
};
