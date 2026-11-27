import type { RequestHandler } from './$types';
import { proxyToBackend } from '$lib/server/api-proxy';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';

export const GET: RequestHandler = async ({ url }) => {
	return await proxyToBackend({
		endpoint     : EXTERNAL_ENDPOINT.VARIANTS.COLORS,
		method       : 'GET',
		searchParams : url.searchParams,
	});
};
