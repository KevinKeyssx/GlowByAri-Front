import {
	X_SECRET as ENV_X_SECRET,
	APP_SECRET_KEY as ENV_APP_SECRET_KEY,
	BACKEND_API_URL as ENV_BACKEND_API_URL,
} from '$app/env/private';
import { z } from 'zod';

const serverEnvSchema = z.object({
	X_SECRET        : z.string().min( 1, 'X_SECRET es requerida para el backend' ).default( 'fashion_glow_secret_key_change_me' ),
	APP_SECRET_KEY  : z.string().min( 1, 'APP_SECRET_KEY es requerida para el backend' ).default( 'fashion_glow_secret_key_change_me' ),
	BACKEND_API_URL : z.string().url( 'BACKEND_API_URL debe ser una URL válida' ).default( 'http://localhost:3000/api/v1' ),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

const rawSecret: string | undefined = ( ENV_X_SECRET || undefined )
	?? ( ENV_APP_SECRET_KEY || undefined )
	?? ( typeof process !== 'undefined' ? ( process.env?.X_SECRET ?? process.env?.APP_SECRET_KEY ) : undefined );

const rawBackendUrl: string | undefined = ( ENV_BACKEND_API_URL || undefined )
	?? ( typeof process !== 'undefined' ? process.env?.BACKEND_API_URL : undefined );

const resolvedSecret: string = rawSecret?.trim() || 'fashion_glow_secret_key_change_me';

const parsedServerEnv = serverEnvSchema.safeParse({
	X_SECRET        : resolvedSecret,
	APP_SECRET_KEY  : resolvedSecret,
	BACKEND_API_URL : rawBackendUrl?.trim() || 'http://localhost:3000/api/v1',
});

if ( !parsedServerEnv.success ) {
	console.error( 'Error en variables de entorno servidor (Back):', parsedServerEnv.error.format() );
	throw new Error( 'Variables de entorno inválidas para el servidor.' );
}

export const serverEnv: ServerEnv = parsedServerEnv.data;
