import type { RequestHandler } from './$types';
import { proxyToBackend, sanitizePathParam } from '$lib/server/api-proxy';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';

export const GET: RequestHandler = async ({ params }): Promise<Response> => {
	const slug: string = sanitizePathParam( params.slug, 'slug' );

	return await proxyToBackend({
		endpoint : EXTERNAL_ENDPOINT.PRODUCTS.DETAIL( slug ),
		method   : 'GET',
	});
};
