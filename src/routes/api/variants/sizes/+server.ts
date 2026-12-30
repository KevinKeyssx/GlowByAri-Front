import type { RequestHandler } from './$types';
import {
	pickAllowedSearchParams,
	proxyToBackend,
} from '$lib/server/api-proxy';
import { EXTERNAL_ENDPOINT } from '$lib/utils/endpoints';

const ALLOWED_SIZE_QUERY_KEYS: readonly string[] = [ 'subcategorySlug' ];

export const GET: RequestHandler = async ({ url }): Promise<Response> => {
	const safeParams: URLSearchParams = pickAllowedSearchParams(
		url.searchParams,
		ALLOWED_SIZE_QUERY_KEYS,
	);

	return await proxyToBackend({
		endpoint     : EXTERNAL_ENDPOINT.VARIANTS.SIZES,
		method       : 'GET',
		searchParams : safeParams,
	});
};