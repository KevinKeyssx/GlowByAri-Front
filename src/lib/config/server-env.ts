import {
	X_SECRET as ENV_X_SECRET,
	APP_SECRET_KEY as ENV_APP_SECRET_KEY,
	BACKEND_API_URL as ENV_BACKEND_API_URL,
} from '$app/env/private';
import { z } from 'zod';

const MIN_PROD_SECRET_LENGTH: number = 32;

const isProduction: boolean = typeof process !== 'undefined' && process.env?.NODE_ENV === 'production';

const serverEnvSchema = z.object({
	X_SECRET        : z.string().trim().min( 1, 'X_SECRET es requerida para el backend' ),
	BACKEND_API_URL : z.url( 'BACKEND_API_URL debe ser una URL válida' ),
}).superRefine( ( data, ctx ): void => {
	if ( !isProduction ) {
		return;
	}

	if ( data.X_SECRET.length < MIN_PROD_SECRET_LENGTH ) {
		ctx.addIssue({
			code    : 'custom',
			path    : [ 'X_SECRET' ],
			message : `X_SECRET en producción debe definirse con al menos ${ MIN_PROD_SECRET_LENGTH } caracteres.`,
		});
	}
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

const rawSecret: string | undefined = ( ENV_X_SECRET || undefined )
	?? ( ENV_APP_SECRET_KEY || undefined )
	?? ( typeof process !== 'undefined' ? ( process.env?.X_SECRET ?? process.env?.APP_SECRET_KEY ) : undefined );

const rawBackendUrl: string | undefined = ( ENV_BACKEND_API_URL || undefined )
	?? ( typeof process !== 'undefined' ? process.env?.BACKEND_API_URL : undefined );

const resolvedSecret: string     = rawSecret?.trim() ?? '';
const resolvedBackendUrl: string = rawBackendUrl?.trim() ?? '';

const parsedServerEnv = serverEnvSchema.safeParse({
	X_SECRET        : resolvedSecret,
	BACKEND_API_URL : resolvedBackendUrl,
});

if ( !parsedServerEnv.success ) {
	console.error( 'Error en variables de entorno servidor (Storefront):', z.treeifyError( parsedServerEnv.error ) );
	throw new Error( 'Variables de entorno inválidas para el servidor.' );
}

export const serverEnv: ServerEnv = parsedServerEnv.data;
