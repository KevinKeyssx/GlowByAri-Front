import { clientEnv } from '$lib/config/client-env';
import type { ProductVariant, VariantImageResponse } from '$lib/types';

export interface ColorGroup {
	colorId      : string;
	colorFamily  : string;
	colorName    : string;
	colorHex     : string;
	variants     : ProductVariant[];
	primaryImage : VariantImageResponse | null;
	images       : VariantImageResponse[];
	totalStock   : number;
}

export const resolveProductImageUrl = (
	rawUrl?      : string | null,
	productSlug? : string | null
): string => {
	if ( !rawUrl ) {
		return '';
	}

	const trimmedUrl: string = rawUrl.trim();
	if ( !trimmedUrl ) {
		return '';
	}

	if (
		trimmedUrl.startsWith( 'http://' )
		|| trimmedUrl.startsWith( 'https://' )
		|| trimmedUrl.startsWith( 'blob:' )
		|| trimmedUrl.startsWith( 'data:' )
		|| trimmedUrl.startsWith( '/' )
	) {
		return trimmedUrl;
	}

	const cleanBase: string = clientEnv.PUBLIC_CLOUDINARY_BASE_URL.replace( /\/+$/, '' );
	const cleanFile: string = trimmedUrl.replace( /^\/+/, '' );

	if ( productSlug && productSlug.trim().length > 0 ) {
		const cleanSlug: string = productSlug.trim().replace( /^\/+|\/+$/g, '' );
		return `${ cleanBase }/products/${ cleanSlug }/${ cleanFile }`;
	}

	return `${ cleanBase }/${ cleanFile }`;
};

const withResolvedImage = (
	img          : VariantImageResponse,
	productSlug? : string
): VariantImageResponse => ({
	...img,
	url : resolveProductImageUrl( img.url, productSlug ),
});

const mergeUniqueImages = (
	current      : VariantImageResponse[],
	incoming     : VariantImageResponse[],
	productSlug? : string
): VariantImageResponse[] => {
	const map: Map<string, VariantImageResponse> = new Map();

	for ( const img of current ) {
		if ( img?.url ) {
			const resolved = withResolvedImage( img, productSlug );
			map.set( resolved.id || resolved.url, resolved );
		}
	}

	for ( const img of incoming ) {
		if ( !img?.url ) continue;

		const resolved = withResolvedImage( img, productSlug );
		const key: string = resolved.id || resolved.url;
		const existing: VariantImageResponse | undefined = map.get( key );

		if ( !existing || ( !existing.isPrimary && resolved.isPrimary ) ) {
			map.set( key, resolved );
		}
	}

	return Array.from( map.values() ).sort(
		( a: VariantImageResponse, b: VariantImageResponse ): number => a.position - b.position
	);
};

export const getVariantPrimaryImage = (
	variant      : ProductVariant | null | undefined,
	productSlug? : string
): VariantImageResponse | null => {
	if ( !variant ) return null;

	if ( variant.primaryImage?.url ) {
		return withResolvedImage( variant.primaryImage, productSlug );
	}

	const firstImg: VariantImageResponse | undefined = variant.images?.find(
		( img: VariantImageResponse ): boolean => Boolean( img?.url )
	);

	return firstImg ? withResolvedImage( firstImg, productSlug ) : null;
};

export const getVariantGalleryImages = (
	variant      : ProductVariant | null | undefined,
	productSlug? : string
): VariantImageResponse[] => {
	if ( !variant ) {
		return [];
	}

	if ( variant.images && variant.images.length > 0 ) {
		return variant.images
			.filter( ( img: VariantImageResponse ): boolean => Boolean( img?.url ) )
			.map( ( img: VariantImageResponse ): VariantImageResponse => withResolvedImage( img, productSlug ) )
			.sort( ( a: VariantImageResponse, b: VariantImageResponse ): number => {
				if ( a.isPrimary !== b.isPrimary ) {
					return a.isPrimary ? -1 : 1;
				}

				return a.position - b.position;
			});
	}

	if ( variant.primaryImage?.url ) {
		return [ withResolvedImage( variant.primaryImage, productSlug ) ];
	}

	return [];
};

export const getProductFallbackImages = (
	variants     : ProductVariant[] | undefined,
	productSlug? : string
): VariantImageResponse[] => {
	if ( !variants || variants.length === 0 ) {
		return [];
	}

	for ( const variant of variants ) {
		if ( variant.images && variant.images.length > 0 ) {
			return [ ...variant.images ]
				.sort( ( a: VariantImageResponse, b: VariantImageResponse ): number => a.position - b.position )
				.map( ( img: VariantImageResponse ): VariantImageResponse => withResolvedImage( img, productSlug ) );
		}
		if ( variant.primaryImage?.url ) {
			return [ withResolvedImage( variant.primaryImage, productSlug ) ];
		}
	}

	return [];
};

export const groupByColorFamily = (
	variants     : ProductVariant[],
	productSlug? : string
): ColorGroup[] => {
	const map: Map<string, ColorGroup> = new Map();

	for ( const variant of variants ) {
		const colorObj       = variant.color;
		const key: string    = colorObj?.id || colorObj?.colorFamily || 'default';
		const variantImages: VariantImageResponse[] = variant.images && variant.images.length > 0
			? variant.images
			: ( variant.primaryImage ? [ variant.primaryImage ] : [] );

		let group: ColorGroup | undefined = map.get( key );
		if ( !group ) {
			group = {
				colorId      : colorObj?.id ?? key,
				colorFamily  : colorObj?.colorFamily ?? 'NEGRO',
				colorName    : colorObj?.name ?? 'Único',
				colorHex     : colorObj?.hex ?? '#111111',
				variants     : [],
				primaryImage : getVariantPrimaryImage( variant, productSlug ),
				images       : mergeUniqueImages( [], variantImages, productSlug ),
				totalStock   : 0,
			};
			map.set( key, group );
		} else {
			group.images = mergeUniqueImages( group.images, variantImages, productSlug );
			if ( !group.primaryImage ) {
				group.primaryImage = getVariantPrimaryImage( variant, productSlug );
			}
		}

		group.variants.push( variant );
		group.totalStock += Number( variant.stock ) || 0;
	}

	const groups: ColorGroup[] = Array.from( map.values() );
	for ( const g of groups ) {
		g.variants.sort( ( a: ProductVariant, b: ProductVariant ): number => a.size.sortOrder - b.size.sortOrder );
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
