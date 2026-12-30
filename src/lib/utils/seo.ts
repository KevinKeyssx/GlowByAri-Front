import { clientEnv } from '$lib/config/client-env';
import {
	seoConfig,
	getActiveSocialUrls,
} from '$lib/config/seo';
import type {
	ProductVariant,
	ProductWithRelations,
	VariantImageResponse,
} from '$lib/types';
import { getProductFallbackImages } from '$lib/utils/colors';
import { stripHtmlTags } from '$lib/utils/rich-text';
import {
	getEffectivePrice,
	getVariantEffectivePrice,
} from '$lib/utils/price';

export interface BreadcrumbItem {
	name : string;
	path : string;
}

export type JsonLdNode = Record<string, unknown>;

export const getSiteBaseUrl = ( overrideUrl?: string ): string => {
	const raw: string = ( overrideUrl ?? clientEnv.PUBLIC_SITE_URL ).trim();
	return raw.replace( /\/+$/, '' );
};

export const buildCanonicalUrl = ( pathname: string, siteUrl?: string ): string => {
	const base: string      = getSiteBaseUrl( siteUrl );
	const normalizedPath    = pathname.startsWith( '/' ) ? pathname : `/${ pathname }`;
	return normalizedPath === '/' ? `${ base }/` : `${ base }${ normalizedPath }`;
};

export const buildAbsoluteAssetUrl = ( pathOrUrl: string, siteUrl?: string ): string => {
	const trimmed: string = pathOrUrl.trim();
	if ( /^https?:\/\//i.test( trimmed ) ) {
		return trimmed;
	}
	const base: string      = getSiteBaseUrl( siteUrl );
	const normalizedPath    = trimmed.startsWith( '/' ) ? trimmed : `/${ trimmed }`;
	return `${ base }${ normalizedPath }`;
};

export const truncateMetaDescription = ( text: string, maxLength = 160 ): string => {
	const cleaned: string = text.replace( /\s+/g, ' ' ).trim();
	if ( cleaned.length <= maxLength ) {
		return cleaned;
	}

	const sliced: string    = cleaned.slice( 0, maxLength - 1 );
	const lastSpace: number = sliced.lastIndexOf( ' ' );
	const safeCut: string   = lastSpace > 80 ? sliced.slice( 0, lastSpace ) : sliced;
	return `${ safeCut }…`;
};

export const serializeJsonLd = ( schema: JsonLdNode | JsonLdNode[] ): string =>
	JSON.stringify( schema ).replace( /</g, '\\u003c' );

export const buildOrganizationSchema = ( siteUrl?: string ): JsonLdNode => {
	const baseUrl: string       = getSiteBaseUrl( siteUrl );
	const sameAs: string[]      = getActiveSocialUrls();
	const address: JsonLdNode   = {
		'@type'          : 'PostalAddress',
		addressCountry   : seoConfig.location.countryCode,
	};

	if ( seoConfig.location.region.trim() ) {
		address.addressRegion = seoConfig.location.region.trim();
	}

	if ( seoConfig.location.locality.trim() ) {
		address.addressLocality = seoConfig.location.locality.trim();
	}

	const contactPoints: JsonLdNode[] = [];

	if ( seoConfig.contact.telephone.trim() ) {
		contactPoints.push({
			'@type'           : 'ContactPoint',
			telephone         : seoConfig.contact.telephone.trim(),
			contactType       : seoConfig.contact.contactType,
			availableLanguage : seoConfig.contact.availableLanguage,
		});
	}

	if ( seoConfig.contact.telegramUsername.trim() ) {
		contactPoints.push({
			'@type'           : 'ContactPoint',
			url               : `https://t.me/${ seoConfig.contact.telegramUsername.trim() }`,
			contactType       : seoConfig.contact.contactType,
			availableLanguage : seoConfig.contact.availableLanguage,
		});
	}

	const schema: JsonLdNode = {
		'@context'  : 'https://schema.org',
		'@type'     : 'Organization',
		'@id'       : `${ baseUrl }/#organization`,
		name        : seoConfig.siteName,
		legalName   : seoConfig.legalName,
		url         : baseUrl,
		logo        : buildAbsoluteAssetUrl( seoConfig.brand.logoPath, baseUrl ),
		image       : buildAbsoluteAssetUrl( seoConfig.brand.ogImagePath, baseUrl ),
		description : seoConfig.defaultDescription,
		address,
		areaServed  : {
			'@type' : 'Country',
			name    : seoConfig.location.countryName,
		},
	};

	if ( sameAs.length > 0 ) {
		schema.sameAs = sameAs;
	}

	if ( contactPoints.length > 0 ) {
		schema.contactPoint = contactPoints;
	}

	return schema;
};

export const buildWebSiteSchema = ( siteUrl?: string ): JsonLdNode => {
	const baseUrl: string = getSiteBaseUrl( siteUrl );

	return {
		'@context'        : 'https://schema.org',
		'@type'           : 'WebSite',
		'@id'             : `${ baseUrl }/#website`,
		url               : baseUrl,
		name              : seoConfig.siteName,
		description       : seoConfig.defaultDescription,
		inLanguage        : seoConfig.language,
		publisher         : {
			'@id' : `${ baseUrl }/#organization`,
		},
		potentialAction   : {
			'@type'       : 'SearchAction',
			target        : {
				'@type'     : 'EntryPoint',
				urlTemplate : `${ baseUrl }/catalogo?q={search_term_string}`,
			},
			'query-input' : 'required name=search_term_string',
		},
	};
};

export const buildBreadcrumbSchema = ( items: BreadcrumbItem[], siteUrl?: string ): JsonLdNode => {
	const baseUrl: string = getSiteBaseUrl( siteUrl );

	return {
		'@context'        : 'https://schema.org',
		'@type'           : 'BreadcrumbList',
		itemListElement   : items.map( ( item: BreadcrumbItem, index: number ): JsonLdNode => ({
			'@type'  : 'ListItem',
			position : index + 1,
			name     : item.name,
			item     : buildCanonicalUrl( item.path, baseUrl ),
		}) ),
	};
};

export const buildItemListSchema = (
	products: ProductWithRelations[],
	listName: string,
	siteUrl?: string,
): JsonLdNode => {
	const baseUrl: string = getSiteBaseUrl( siteUrl );

	return {
		'@context'        : 'https://schema.org',
		'@type'           : 'ItemList',
		name              : listName,
		numberOfItems     : products.length,
		itemListElement   : products.map( ( product: ProductWithRelations, index: number ): JsonLdNode => ({
			'@type'  : 'ListItem',
			position : index + 1,
			url      : buildCanonicalUrl( `/producto/${ product.slug }`, baseUrl ),
			name     : product.name,
		}) ),
	};
};

export const getProductPrimarySeoImage = (
	product: ProductWithRelations,
	siteUrl?: string,
): string => {
	const fallbackImages: VariantImageResponse[] = getProductFallbackImages( product.variants ?? [], product.slug );
	const firstUrl: string | undefined = fallbackImages[ 0 ]?.url ?? product.images?.[ 0 ]?.url;

	if ( firstUrl ) {
		return buildAbsoluteAssetUrl( firstUrl, siteUrl );
	}

	return buildAbsoluteAssetUrl( seoConfig.brand.ogImagePath, siteUrl );
};

export const buildProductSchema = (
	product: ProductWithRelations,
	siteUrl?: string,
): JsonLdNode => {
	const baseUrl: string       = getSiteBaseUrl( siteUrl );
	const productUrl: string    = buildCanonicalUrl( `/producto/${ product.slug }`, baseUrl );
	const variants: ProductVariant[] = product.variants ?? [];

	const variantImageUrls: string[] = variants.flatMap( ( v: ProductVariant ): string[] =>
		( v.images ?? [] ).map( ( img: VariantImageResponse ): string => buildAbsoluteAssetUrl( img.url, baseUrl ) )
	);
	const poolImageUrls: string[] = ( product.images ?? [] ).map( ( img ): string =>
		buildAbsoluteAssetUrl( img.url, baseUrl )
	);
	const uniqueImages: string[] = Array.from( new Set( [ ...variantImageUrls, ...poolImageUrls ] ) );

	if ( uniqueImages.length === 0 ) {
		uniqueImages.push( getProductPrimarySeoImage( product, baseUrl ) );
	}

	const totalStock: number = variants.length > 0
		? variants.reduce( ( sum: number, v: ProductVariant ): number => sum + Math.max( 0, Number( v.stock ) || 0 ), 0 )
		: 1;

	const availability: string = totalStock > 0
		? 'https://schema.org/InStock'
		: 'https://schema.org/OutOfStock';

	const variantPrices: number[] = variants.map( ( v: ProductVariant ): number =>
		getVariantEffectivePrice( v, product )
	);
	const fallbackPrice: number = getEffectivePrice( product );
	const minPrice: number = variantPrices.length > 0 ? Math.min( ...variantPrices ) : fallbackPrice;
	const maxPrice: number = variantPrices.length > 0 ? Math.max( ...variantPrices ) : fallbackPrice;

	const offers: JsonLdNode = minPrice !== maxPrice
		? {
			'@type'       : 'AggregateOffer',
			url           : productUrl,
			priceCurrency : seoConfig.defaultCurrency,
			lowPrice      : String( minPrice ),
			highPrice     : String( maxPrice ),
			offerCount    : String( variants.length ),
			availability,
			itemCondition : 'https://schema.org/NewCondition',
			seller        : {
				'@id' : `${ baseUrl }/#organization`,
			},
		}
		: {
			'@type'       : 'Offer',
			url           : productUrl,
			priceCurrency : seoConfig.defaultCurrency,
			price         : String( minPrice ),
			availability,
			itemCondition : 'https://schema.org/NewCondition',
			seller        : {
				'@id' : `${ baseUrl }/#organization`,
			},
		};

	const schema: JsonLdNode = {
		'@context'  : 'https://schema.org',
		'@type'     : 'Product',
		'@id'       : `${ productUrl }#product`,
		name        : product.name,
		description : truncateMetaDescription( stripHtmlTags( product.description ) || product.name, 300 ),
		image       : uniqueImages,
		url         : productUrl,
		sku         : variants[ 0 ]?.sku ?? product.slug,
		offers,
	};

	if ( product.brand?.name ) {
		schema.brand = {
			'@type' : 'Brand',
			name    : product.brand.name,
		};
	}

	if ( product.category?.name ) {
		schema.category = product.subcategory?.name
			? `${ product.category.name } > ${ product.subcategory.name }`
			: product.category.name;
	}

	return schema;
};
