import { serverEnv } from '$lib/config/server-env';

export interface BackendFetchOptions {
	endpoint     : string;
	searchParams?: URLSearchParams;
	timeoutMs?   : number;
}

export interface BackendFetchResult<T> {
	data   : T | null;
	status : number;
	ok     : boolean;
}

export const fetchFromBackend = async <T>({
	endpoint,
	searchParams,
	timeoutMs = 4000,
}: BackendFetchOptions ): Promise<BackendFetchResult<T>> => {
	const queryString: string = searchParams && searchParams.toString().length > 0
		? `?${ searchParams.toString() }`
		: '';
	const targetUrl: string   = `${ serverEnv.BACKEND_API_URL }/${ endpoint }${ queryString }`;

	const controller: AbortController             = new AbortController();
	const timer: ReturnType<typeof setTimeout>    = setTimeout( (): void => controller.abort(), timeoutMs );

	try {
		const res: Response = await fetch( targetUrl, {
			method  : 'GET',
			headers : {
				'Content-Type' : 'application/json',
				'x-secret'     : serverEnv.X_SECRET,
			},
			signal  : controller.signal,
		});

		if ( !res.ok ) {
			return {
				data   : null,
				status : res.status,
				ok     : false,
			};
		}

		const data: T = await res.json() as T;
		return {
			data,
			status : res.status,
			ok     : true,
		};
	} catch ( error ) {
		console.warn( `[SSR Backend Fetch] No se pudo obtener ${ targetUrl }:`, error instanceof Error ? error.message : error );
		return {
			data   : null,
			status : 503,
			ok     : false,
		};
	} finally {
		clearTimeout( timer );
	}
};
