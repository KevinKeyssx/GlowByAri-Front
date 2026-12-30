import type { RequestHandler } from './$types';
import { proxyToBackend, sanitizePathParam } from '$lib/server/api-proxy';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';

export const GET: RequestHandler = async ({ params }): Promise<Response> => {
	const id: string = sanitizePathParam( params.id, 'id' );

	return await proxyToBackend({
		endpoint : EXTERNAL_ENDPOINT.CATEGORIES.DETAIL( id ),
		method   : 'GET',
	});
};
