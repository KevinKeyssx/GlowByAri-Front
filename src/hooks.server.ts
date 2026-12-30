import type { Handle } from '@sveltejs/kit/hooks';

const CSP_DIRECTIVES: readonly string[] = [
	"default-src 'self'",
	"script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com",
	"style-src 'self' 'unsafe-inline'",
	"img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://www.google-analytics.com https://www.googletagmanager.com https://*.google-analytics.com",
	"font-src 'self' data:",
	"connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
	"object-src 'none'",
	"base-uri 'self'",
	"form-action 'self'",
	"frame-ancestors 'self'",
];

const CONTENT_SECURITY_POLICY: string = CSP_DIRECTIVES.join( '; ' );

export const handle: Handle = async ({ event, resolve }): Promise<Response> => {
	const response: Response = await resolve( event );

	response.headers.set( 'X-Content-Type-Options', 'nosniff' );
	response.headers.set( 'X-Frame-Options', 'SAMEORIGIN' );
	response.headers.set( 'Referrer-Policy', 'strict-origin-when-cross-origin' );
	response.headers.set( 'Permissions-Policy', 'camera=(), microphone=(), geolocation=()' );
	response.headers.set( 'Content-Security-Policy', CONTENT_SECURITY_POLICY );

	if ( event.url.protocol === 'https:' ) {
		response.headers.set( 'Strict-Transport-Security', 'max-age=31536000; includeSubDomains' );
	}

	return response;
};