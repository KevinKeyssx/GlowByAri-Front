import { error } from '@sveltejs/kit';
import { serverEnv } from '$lib/config/server-env';

export interface ProxyOptions {
	endpoint      : string;
	method?       : 'GET';
	searchParams? : URLSearchParams;
	timeoutMs?    : number;
	cacheControl? : string;
}

export interface PickSearchParamsOptions {
	maxPageSize? : number;
}

export interface ProxyErrorResponse {
	statusCode : number;
	message    : string;
}

const CONTROL_CHAR_REGEX: RegExp    = /[\x00-\x1f\x7f]/;
const DEFAULT_TIMEOUT_MS: number    = 10_000;
const DEFAULT_MAX_PAGE_SIZE: number = 120;
const DEFAULT_CACHE_CONTROL: string = 'public, max-age=30, stale-while-revalidate=60';

export const sanitizePathParam = ( value: string, paramName: string = 'id' ): string => {
	const trimmed: string = value.trim();

	if (
		!trimmed
		|| trimmed.includes( '..' )
		|| trimmed.includes( '/' )
		|| trimmed.includes( '\\' )
		|| CONTROL_CHAR_REGEX.test( trimmed )
	) {
		throw error( 400, `Parámetro "${ paramName }" inválido.` );
	}

	return encodeURIComponent( trimmed );
};

export const pickAllowedSearchParams = (
	searchParams : URLSearchParams,
	allowedKeys  : readonly string[],
	options      : PickSearchParamsOptions = {},
): URLSearchParams => {
	const allowedSet: ReadonlySet<string> = new Set( allowedKeys );
	const maxPageSize: number             = options.maxPageSize ?? DEFAULT_MAX_PAGE_SIZE;
	const filtered: URLSearchParams       = new URLSearchParams();

	for ( const [ key, rawValue ] of searchParams.entries() ) {
		if ( !allowedSet.has( key ) ) {
			continue;
		}

		const value: string = rawValue.trim();

        if ( !value ) {
			continue;
		}

		if ( key === 'pageSize' ) {
			const parsed: number = Number( value );

            if ( !Number.isInteger( parsed ) || parsed < 1 ) {
				continue;
			}

            filtered.set( key, String( Math.min( parsed, maxPageSize ) ) );

            continue;
		}

		if ( key === 'page' ) {
			const parsed: number = Number( value );

            if ( !Number.isInteger( parsed ) || parsed < 1 ) {
				continue;
			}

            filtered.set( key, String( parsed ) );

            continue;
		}

		filtered.set( key, value );
	}

	return filtered;
};

export const proxyToBackend = async ({
	endpoint,
	method = 'GET',
	searchParams,
	timeoutMs = DEFAULT_TIMEOUT_MS,
	cacheControl = DEFAULT_CACHE_CONTROL,
}: ProxyOptions ): Promise<Response> => {
	const queryString: string = searchParams && searchParams.toString().length > 0
		? `?${ searchParams.toString() }`
		: '';
	const targetUrl: string = `${ serverEnv.BACKEND_API_URL }/${ endpoint }${ queryString }`;

	try {
		const headers: Record<string, string> = {
			'Content-Type' : 'application/json',
			'x-secret'     : serverEnv.X_SECRET,
		};

		const res: Response = await fetch( targetUrl, {
			method,
			headers,
			signal : AbortSignal.timeout( timeoutMs ),
		});

		const data: unknown = await res.json().catch( () => ({}) );

		if ( res.ok ) {
			return Response.json( data, {
				status  : res.status,
				headers : {
					'Cache-Control' : cacheControl,
				},
			});
		}

		if ( res.status >= 500 ) {
			console.error( `[BFF Proxy Error] Backend respondió ${ res.status } en ${ targetUrl }:`, data );
			const errorPayload: ProxyErrorResponse = {
				statusCode : res.status,
				message    : 'Error interno del servidor. Intenta nuevamente.',
			};
			return Response.json( errorPayload, { status : res.status });
		}

		return Response.json( data, { status : res.status });
	} catch ( err: unknown ) {
		console.error( `[BFF Proxy Error] No se pudo conectar con ${ targetUrl }:`, err );
		const errorPayload: ProxyErrorResponse = {
			statusCode : 503,
			message    : 'Servicio temporalmente no disponible. Intenta nuevamente.',
		};
		return Response.json( errorPayload, { status : 503 });
	}
};