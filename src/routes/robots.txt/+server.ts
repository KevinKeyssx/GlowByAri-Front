import type { RequestHandler } from './$types';
import { getSiteBaseUrl } from '$lib/utils/seo';

export const GET: RequestHandler = async (): Promise<Response> => {
	const siteUrl: string = getSiteBaseUrl();

	const lines: string[] = [
		'# robots.txt — GlowByAri Boutique',
		'User-agent: *',
		'Allow: /',
		'',
		'# Bloquear endpoints privados, API y rutas no indexables',
		'Disallow: /api/',
		'Disallow: /login',
		'Disallow: /favoritos',
		'',
		`Sitemap: ${ siteUrl }/sitemap.xml`,
	];

	return new Response( `${ lines.join( '\n' ) }\n`, {
		status  : 200,
		headers : {
			'Content-Type'  : 'text/plain; charset=utf-8',
			'Cache-Control' : 'public, max-age=3600',
		},
	});
};
