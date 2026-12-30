import type { CatalogFilters, Gender, SortOption } from '$lib/types';
import { DEFAULT_FILTERS } from '$lib/types';

export const serializeFilters = ( filters: CatalogFilters ): URLSearchParams => {
	const params = new URLSearchParams();
	if ( filters.query )                        params.set( 'q', filters.query );
	if ( filters.categorySlug )                  params.set( 'cat', filters.categorySlug );
	if ( filters.subcategorySlug )               params.set( 'sub', filters.subcategorySlug );
	if ( filters.genders.length )                params.set( 'gen', filters.genders.join( ',' ) );
	if ( filters.brandSlugs.length )             params.set( 'marca', filters.brandSlugs.join( ',' ) );
	if ( filters.colorFamilies.length )          params.set( 'color', filters.colorFamilies.join( ',' ) );
	if ( filters.sizes.length )                  params.set( 'talla', filters.sizes.join( ',' ) );
	if ( filters.priceMin !== null )             params.set( 'pmin', String( filters.priceMin ) );
	if ( filters.priceMax !== null )             params.set( 'pmax', String( filters.priceMax ) );
	if ( filters.onlyOnSale )                    params.set( 'oferta', '1' );
	if ( filters.onlyInStock )                   params.set( 'stock', '1' );
	if ( filters.sort !== DEFAULT_FILTERS.sort )         params.set( 'orden', filters.sort );
	if ( filters.page > 1 )                              params.set( 'pag', String( filters.page ) );
	if ( filters.pageSize !== DEFAULT_FILTERS.pageSize ) params.set( 'limit', String( filters.pageSize ) );

	for ( const [ slug, values ] of Object.entries( filters.attributes ) ) {
		if ( values.length ) params.set( `attr_${ slug }`, values.join( ',' ) );
	}

	return params;
};

export const serializeApiFilters = ( filters: CatalogFilters ): URLSearchParams => {
	const params = new URLSearchParams();

	if ( filters.query )                              params.set( 'query', filters.query );
	if ( filters.categorySlug )                       params.set( 'categorySlug', filters.categorySlug );
	if ( filters.subcategorySlug )                    params.set( 'subcategorySlug', filters.subcategorySlug );
	if ( filters.genders.length > 0 )                 params.set( 'genders', filters.genders.join( ',' ) );
	if ( filters.brandSlugs.length > 0 )              params.set( 'brandSlugs', filters.brandSlugs.join( ',' ) );
	if ( filters.colorFamilies.length > 0 )           params.set( 'colorFamilies', filters.colorFamilies.join( ',' ) );
	if ( filters.sizes.length > 0 )                   params.set( 'sizes', filters.sizes.join( ',' ) );
	if ( filters.priceMin !== null )                  params.set( 'priceMin', filters.priceMin.toString() );
	if ( filters.priceMax !== null )                  params.set( 'priceMax', filters.priceMax.toString() );

	if ( Object.keys( filters.attributes ).length > 0 ) {
		params.set( 'attributes', JSON.stringify( filters.attributes ) );
	}

	if ( filters.onlyOnSale )                         params.set( 'onlyOnSale', 'true' );
	if ( filters.onlyInStock )                        params.set( 'onlyInStock', 'true' );
	if ( filters.sort )                               params.set( 'sort', filters.sort );
	if ( filters.page )                               params.set( 'page', filters.page.toString() );
	if ( filters.pageSize )                           params.set( 'pageSize', filters.pageSize.toString() );

	return params;
};

const VALID_GENDERS: Gender[]   = [ 'HOMBRE', 'MUJER', 'UNISEX' ];
const VALID_SORTS: SortOption[] = [
	'relevancia', 'precio-asc', 'precio-desc', 'nombre-asc', 'nombre-desc', 'recientes',
];

const parseNonNegativeNumber = ( raw: string | null ): number | null => {
	if ( raw === null || raw.trim() === '' ) {
		return null;
	}

	const parsed: number = Number( raw );
	return Number.isFinite( parsed ) && parsed >= 0 ? parsed : null;
};

const parsePositiveInt = ( raw: string | null, fallback: number ): number => {
	if ( raw === null || raw.trim() === '' ) {
		return fallback;
	}

	const parsed: number = Number( raw );
	return Number.isInteger( parsed ) && parsed >= 1 ? parsed : fallback;
};

export const parseFilters = ( searchParams: URLSearchParams ): CatalogFilters => {
	const rawGenders   = searchParams.get( 'gen' )?.split( ',' ) ?? [];
	const validGenders = rawGenders.filter( ( g ): g is Gender =>
		VALID_GENDERS.includes( g as Gender ),
	);

	const rawSort  = searchParams.get( 'orden' );
	const validSort: SortOption = ( rawSort && VALID_SORTS.includes( rawSort as SortOption ) )
		? ( rawSort as SortOption )
		: DEFAULT_FILTERS.sort;

	const attributes: Record<string, string[]> = {};
	for ( const [ key, value ] of searchParams.entries() ) {
		if ( key.startsWith( 'attr_' ) ) {
			const slug         = key.replace( 'attr_', '' );
			attributes[ slug ] = value.split( ',' );
		}
	}

	const parsedLimit: number = parsePositiveInt( searchParams.get( 'limit' ), DEFAULT_FILTERS.pageSize );
	const validLimit: number  = [ 20, 40, 80, 120 ].includes( parsedLimit ) ? parsedLimit : DEFAULT_FILTERS.pageSize;

	return {
		query           : searchParams.get( 'q' ) ?? '',
		categorySlug    : searchParams.get( 'cat' ),
		subcategorySlug : searchParams.get( 'sub' ),
		genders         : validGenders,
		brandSlugs      : searchParams.get( 'marca' )?.split( ',' ).filter( Boolean ) ?? [],
		colorFamilies   : searchParams.get( 'color' )?.split( ',' ).filter( Boolean ) ?? [],
		sizes           : searchParams.get( 'talla' )?.split( ',' ).filter( Boolean ) ?? [],
		priceMin        : parseNonNegativeNumber( searchParams.get( 'pmin' ) ),
		priceMax        : parseNonNegativeNumber( searchParams.get( 'pmax' ) ),
		attributes,
		onlyOnSale      : searchParams.get( 'oferta' ) === '1',
		onlyInStock     : searchParams.get( 'stock' ) === '1',
		sort            : validSort,
		page            : parsePositiveInt( searchParams.get( 'pag' ), 1 ),
		pageSize        : validLimit,
	};
};


export const countActiveFilters = ( filters: CatalogFilters ): number => {
	let count = 0;

    if ( filters.query )                        count++;

    if ( filters.categorySlug )                  count++;

    if ( filters.subcategorySlug )               count++;

    count += filters.genders.length;
	count += filters.brandSlugs.length;
	count += filters.colorFamilies.length;
	count += filters.sizes.length;

    if ( filters.priceMin !== null )             count++;

    if ( filters.priceMax !== null )             count++;

    if ( filters.onlyOnSale )                    count++;

    if ( filters.onlyInStock )                   count++;

    for ( const values of Object.values( filters.attributes ) ) count += values.length;

    return count;
};
