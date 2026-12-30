// Rutas internas de SvelteKit BFF (consumidas por el navegador via TanStack Query)
export const INTERNAL_ENDPOINT = {
	PRODUCTS   : {
		LIST     : 'products',
		FEATURED : 'products/featured',
		OFFERS   : 'products/offers',
		DETAIL   : ( slug: string ): string => `products/${ slug }`,
	},
	CATEGORIES : {
		LIST   : 'categories',
		DETAIL : ( id: string ): string => `categories/${ id }`,
	},
	BRANDS     : {
		LIST   : 'brands',
		DETAIL : ( id: string ): string => `brands/${ id }`,
	},
	VARIANTS   : {
		COLORS : 'variants/colors',
		SIZES  : 'variants/sizes',
	},
	ATTRIBUTES : {
		LIST : 'attribute-definitions',
	},
} as const;

// Rutas externas de NestJS (consumidas por el servidor SvelteKit +server.ts)
export const EXTERNAL_ENDPOINT = {
	PRODUCTS   : {
		LIST     : 'products',
		FEATURED : 'products/featured',
		OFFERS   : 'products/offers',
		DETAIL   : ( slug: string ): string => `products/${ slug }`,
	},
	CATEGORIES : {
		LIST   : 'categories',
		DETAIL : ( id: string ): string => `categories/${ id }`,
	},
	BRANDS     : {
		LIST   : 'brands',
		DETAIL : ( id: string ): string => `brands/${ id }`,
	},
	VARIANTS   : {
		COLORS : 'variants/colors',
		SIZES  : 'variants/sizes',
	},
	ATTRIBUTES : {
		LIST : 'attribute-definitions',
	},
} as const;
