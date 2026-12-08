import { clientEnv } from '$lib/config/client-env';

/**
 * Redes sociales de la marca (para el campo `sameAs` en JSON-LD Organization).
 * Deja vacío (`''`) cualquier canal que aún no esté creado; solo se incluirán
 * las URLs válidas y no vacías en el Schema.org publicado.
 */
export interface SeoSocialLinks {
	instagram : string;
	tiktok    : string;
	facebook  : string;
	x         : string;
	youtube   : string;
	other     : string[];
}

/**
 * Datos de ubicación comercial (visibles en el footer y publicados en Schema.org).
 * Edita estos valores manualmente cuando definas ciudad/región exacta.
 */
export interface SeoLocationConfig {
	countryName      : string;
	countryCode      : string;
	region           : string;
	locality         : string;
	displayLabel     : string;
	shippingLabel    : string;
	shippingCoverage : string;
}

export interface SeoBrandAssets {
	logoPath    : string;
	ogImagePath : string;
	ogImageAlt  : string;
}

export interface SeoContactConfig {
	telephone         : string;
	telegramUsername  : string;
	contactType       : string;
	availableLanguage : string[];
}

export interface SeoConfig {
	siteName           : string;
	legalName          : string;
	defaultTitle       : string;
	defaultDescription : string;
	locale             : string;
	language           : string;
	defaultCurrency    : string;
	themeColor         : string;
	location           : SeoLocationConfig;
	brand              : SeoBrandAssets;
	socialLinks        : SeoSocialLinks;
	contact            : SeoContactConfig;
}

export const seoConfig: SeoConfig = {
	siteName           : 'GlowByAri',
	legalName          : 'GlowByAri Boutique',
	defaultTitle       : 'GlowByAri — Tienda Online de Moda, Calzado & Accesorios',
	defaultDescription : 'Descubre las últimas tendencias en moda masculina, femenina y unisex. Ropa, zapatillas, sandalias y accesorios exclusivos en GlowByAri.',
	locale             : 'es_VE',
	language           : 'es',
	defaultCurrency    : 'CLP',
	themeColor         : '#ec4899',
	location           : {
		countryName      : 'Venezuela',
		countryCode      : 'VE',
		region           : '',
		locality         : '',
		displayLabel     : 'Venezuela',
		shippingLabel    : 'Envíos a todo el país',
		shippingCoverage : 'Envíos nacionales e internacionales',
	},
	brand              : {
		logoPath    : '/logo.avif',
		// Nota: para máxima compatibilidad en previews de WhatsApp/Telegram/Facebook,
		// puedes reemplazar este path por un archivo .jpg, .png o .webp de 1200x630px en /static.
		ogImagePath : '/glowbyari.avif',
		ogImageAlt  : 'GlowByAri Boutique — Moda, Calzado & Accesorios Exclusivos',
	},
	socialLinks        : {
		// Agrega aquí las URLs completas cuando crees tus redes (ej. 'https://www.instagram.com/glowbyari')
		instagram : '',
		tiktok    : '',
		facebook  : '',
		x         : '',
		youtube   : '',
		other     : [],
	},
	contact            : {
		telephone         : clientEnv.PUBLIC_WHATSAPP_NUMBER,
		telegramUsername  : clientEnv.PUBLIC_TELEGRAM_USERNAME,
		contactType       : 'customer service',
		availableLanguage : [ 'Spanish' ],
	},
};

export const getActiveSocialUrls = ( links: SeoSocialLinks = seoConfig.socialLinks ): string[] => {
	const candidates: string[] = [
		links.instagram,
		links.tiktok,
		links.facebook,
		links.x,
		links.youtube,
		...links.other,
	];

	return candidates
		.map( ( url: string ): string => url.trim() )
		.filter( ( url: string ): boolean => url.length > 0 );
};
