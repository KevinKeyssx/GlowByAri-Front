import type { RequestHandler } from './$types';
import type {
	PaginatedProductsResponse,
	ProductWithRelations,
} from '$lib/types';
import { fetchFromBackend } from '$lib/server/backend';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';
import {
	buildCanonicalUrl,
	getSiteBaseUrl,
} from '$lib/utils/seo';

interface SitemapUrlEntry {
	loc        : string;
	lastmod?   : string;
	changefreq : 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
	priority   : string;
}

const escapeXml = ( value: string ): string =>
	value
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' )
		.replace( /"/g, '&quot;' )
		.replace( /'/g, '&apos;' );

const formatLastMod = ( isoDate?: string | null ): string | undefined => {
	if ( !isoDate ) return undefined;
	const parsed: Date = new Date( isoDate );
	if ( Number.isNaN( parsed.getTime() ) ) return undefined;
	return parsed.toISOString().split( 'T' )[ 0 ];
};

const fetchAllActiveProducts = async (): Promise<ProductWithRelations[]> => {
	const collected: ProductWithRelations[] = [];
	const pageSize: number                  = 100;
	const maxPages: number                  = 50;

	for ( let page: number = 1; page <= maxPages; page++ ) {
		const params: URLSearchParams = new URLSearchParams({
			page     : String( page ),
			pageSize : String( pageSize ),
		});

		const result = await fetchFromBackend<PaginatedProductsResponse>({
			endpoint     : EXTERNAL_ENDPOINT.PRODUCTS.LIST,
			searchParams : params,
		});

		if ( !result.ok || !result.data || result.data.products.length === 0 ) {
			break;
		}

		collected.push( ...result.data.products );

		if ( page >= result.data.totalPages ) {
			break;
		}
	}

	return collected;
};

export const GET: RequestHandler = async (): Promise<Response> => {
	const siteUrl: string                   = getSiteBaseUrl();
	const today: string                     = new Date().toISOString().split( 'T' )[ 0 ];
	const products: ProductWithRelations[]  = await fetchAllActiveProducts();

	const entries: SitemapUrlEntry[] = [
		{
			loc        : buildCanonicalUrl( '/', siteUrl ),
			lastmod    : today,
			changefreq : 'daily',
			priority   : '1.0',
		},
		{
			loc        : buildCanonicalUrl( '/catalogo', siteUrl ),
			lastmod    : today,
			changefreq : 'daily',
			priority   : '0.9',
		},
	];

	const seenSlugs: Set<string> = new Set();

	for ( const product of products ) {
		if ( !product.isActive || !product.slug || seenSlugs.has( product.slug ) ) {
			continue;
		}

		seenSlugs.add( product.slug );
		entries.push({
			loc        : buildCanonicalUrl( `/producto/${ product.slug }`, siteUrl ),
			lastmod    : formatLastMod( product.createdAt ) ?? today,
			changefreq : 'weekly',
			priority   : '0.8',
		});
	}

	const urlNodes: string = entries
		.map( ( entry: SitemapUrlEntry ): string => {
			const lastmodTag: string = entry.lastmod ? `\n\t\t<lastmod>${ escapeXml( entry.lastmod ) }</lastmod>` : '';
			return `\t<url>\n\t\t<loc>${ escapeXml( entry.loc ) }</loc>${ lastmodTag }\n\t\t<changefreq>${ entry.changefreq }</changefreq>\n\t\t<priority>${ entry.priority }</priority>\n\t</url>`;
		})
		.join( '\n' );

	const xml: string = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		urlNodes,
		'</urlset>',
	].join( '\n' );

	return new Response( xml, {
		status  : 200,
		headers : {
			'Content-Type'  : 'application/xml; charset=utf-8',
			'Cache-Control' : 'public, max-age=3600',
		},
	});
};
