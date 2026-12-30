import { defineEnvVars } from '@sveltejs/kit/env';

const optionalString = ( fallback: string ): ( ( value: string | undefined ) => string ) =>
	( value: string | undefined ): string => {
		const trimmed: string | undefined = value?.trim();
		return trimmed && trimmed.length > 0 ? trimmed : fallback;
	};

export const variables = defineEnvVars({
	X_SECRET        : {
		public      : false,
		description : 'Secret header sent to GlowByAri-Back API',
		schema      : optionalString( '' ),
	},
	BACKEND_API_URL : {
		public      : false,
		description : 'Base URL for GlowByAri-Back NestJS API',
		schema      : optionalString( '' ),
	},
});
