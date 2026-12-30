import type { ProductWithRelations } from '$lib/types';
import { stripHtmlTags } from '$lib/utils/rich-text';

export const removeDiacritics = ( str: string ): string =>
	str.normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' );

export const normalizeSearch = ( str: string ): string =>
	removeDiacritics( str ).toLowerCase().trim();

export const fuzzyMatch = ( needle: string, haystack: string ): boolean => {
	const n: string = normalizeSearch( needle );
	const h: string = normalizeSearch( haystack );

    if ( h.includes( n ) ) return true;

    let ni: number = 0;

    for ( let i: number = 0; i < h.length && ni < n.length; i++ ) {
		if ( h[ i ] === n[ ni ] ) ni++;
	}
	return ni === n.length && n.length > 2;
};


export const searchProducts = (
	products : ProductWithRelations[],
	query    : string,
): ProductWithRelations[] => {
	if ( !query.trim() ) return products;

    const q: string = normalizeSearch( query );

    return products.filter( ( p: ProductWithRelations ): boolean => {
		const fields: string[] = [
			p.name,
			p.brand?.name ?? '',
			p.subcategory?.name ?? '',
			p.category?.name ?? '',
			stripHtmlTags( p.description ),
			...( p.searchKeywords ?? [] ),
		].filter( Boolean );

        return fields.some( ( f: string ): boolean => fuzzyMatch( q, f ) );
	});
};
