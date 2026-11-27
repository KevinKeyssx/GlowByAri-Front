import type { ProductVariant, VariantImageResponse } from '$lib/types';

export interface ColorGroup {
	colorFamily  : string;
	colorName    : string;
	colorHex     : string;
	variants     : ProductVariant[];
	primaryImage : VariantImageResponse | null;
	images       : VariantImageResponse[];
	totalStock   : number;
}

const mergeUniqueImages = (
	current : VariantImageResponse[],
	incoming : VariantImageResponse[]
): VariantImageResponse[] => {
	const map: Map<string, VariantImageResponse> = new Map();

	for ( const img of current ) {
		if ( img?.url ) {
			map.set( img.id || img.url, img );
		}
	}

	for ( const img of incoming ) {
		if ( !img?.url ) continue;

		const key: string = img.id || img.url;
		const existing: VariantImageResponse | undefined = map.get( key );

		if ( !existing || ( !existing.isPrimary && img.isPrimary ) ) {
			map.set( key, img );
		}
	}

	return Array.from( map.values() ).sort(
		( a: VariantImageResponse, b: VariantImageResponse ): number => a.position - b.position
	);
};

export const getVariantPrimaryImage = (
	variant : ProductVariant | null | undefined
): VariantImageResponse | null => {
	if ( !variant ) return null;

	if ( variant.primaryImage?.url ) {
		return variant.primaryImage;
	}

	const firstImg: VariantImageResponse | undefined = variant.images?.find(
		( img: VariantImageResponse ): boolean => Boolean( img?.url )
	);

	return firstImg ?? null;
};

export const getProductFallbackImages = (
	variants : ProductVariant[] | undefined
): VariantImageResponse[] => {
	if ( !variants || variants.length === 0 ) {
		return [];
	}

	for ( const variant of variants ) {
		if ( variant.images && variant.images.length > 0 ) {
			return [ ...variant.images ].sort(
				( a: VariantImageResponse, b: VariantImageResponse ): number => a.position - b.position
			);
		}
		if ( variant.primaryImage?.url ) {
			return [ variant.primaryImage ];
		}
	}

	return [];
};

export const groupByColorFamily = ( variants: ProductVariant[] ): ColorGroup[] => {
	const map: Map<string, ColorGroup> = new Map();

	for ( const variant of variants ) {
		const key: string = variant.colorFamily;
		const variantImages: VariantImageResponse[] = variant.images && variant.images.length > 0
			? variant.images
			: ( variant.primaryImage ? [ variant.primaryImage ] : [] );

		let group: ColorGroup | undefined = map.get( key );
		if ( !group ) {
			group = {
				colorFamily  : variant.colorFamily,
				colorName    : variant.colorName,
				colorHex     : variant.colorHex,
				variants     : [],
				primaryImage : getVariantPrimaryImage( variant ),
				images       : mergeUniqueImages( [], variantImages ),
				totalStock   : 0,
			};
			map.set( key, group );
		} else {
			group.images = mergeUniqueImages( group.images, variantImages );
			if ( !group.primaryImage ) {
				group.primaryImage = getVariantPrimaryImage( variant );
			}
		}

		group.variants.push( variant );
		group.totalStock += Number( variant.stock ) || 0;
	}

	const groups: ColorGroup[] = Array.from( map.values() );
	for ( const g of groups ) {
		g.variants.sort( ( a: ProductVariant, b: ProductVariant ): number => a.sizeOrder - b.sizeOrder );
		if ( !g.primaryImage && g.images.length > 0 ) {
			g.primaryImage = g.images.find( ( img: VariantImageResponse ): boolean => img.isPrimary ) ?? g.images[ 0 ];
		}
	}

	return groups;
};

export const getContrastColor = ( hex: string ): '#FFFFFF' | '#000000' => {
	const r: number   = parseInt( hex.slice( 1, 3 ), 16 );
	const g: number   = parseInt( hex.slice( 3, 5 ), 16 );
	const b: number   = parseInt( hex.slice( 5, 7 ), 16 );
	const lum: number = ( 0.299 * r + 0.587 * g + 0.114 * b ) / 255;
	return lum > 0.5 ? '#000000' : '#FFFFFF';
};
