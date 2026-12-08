<script lang="ts">
	import { seoConfig } from '$lib/config/seo';
	import {
		buildAbsoluteAssetUrl,
		buildCanonicalUrl,
		getSiteBaseUrl,
		serializeJsonLd,
		truncateMetaDescription,
		type JsonLdNode,
	} from '$lib/utils/seo';

	interface Props {
		title?               : string;
		description?         : string;
		canonicalPath?       : string;
		noindex?             : boolean;
		nofollow?            : boolean;
		ogType?              : 'website' | 'product';
		image?               : string;
		imageAlt?            : string;
		productPrice?        : number | null;
		productCurrency?     : string;
		productAvailability? : 'instock' | 'oos' | null;
		jsonLd?              : JsonLdNode | JsonLdNode[];
		siteUrl?             : string;
	}

	let {
		title               = seoConfig.defaultTitle,
		description         = seoConfig.defaultDescription,
		canonicalPath       = '/',
		noindex             = false,
		nofollow            = false,
		ogType              = 'website',
		image               = seoConfig.brand.ogImagePath,
		imageAlt            = seoConfig.brand.ogImageAlt,
		productPrice        = null,
		productCurrency     = seoConfig.defaultCurrency,
		productAvailability = null,
		jsonLd,
		siteUrl,
	}: Props = $props();

	const resolvedSiteUrl     = $derived<string>( getSiteBaseUrl( siteUrl ) );
	const resolvedDescription = $derived<string>( truncateMetaDescription( description ) );
	const resolvedCanonical   = $derived<string>( buildCanonicalUrl( canonicalPath, resolvedSiteUrl ) );
	const resolvedImage       = $derived<string>( buildAbsoluteAssetUrl( image, resolvedSiteUrl ) );

	const robotsContent = $derived.by<string>( (): string => {
		if ( noindex ) {
			return nofollow ? 'noindex, nofollow' : 'noindex, follow';
		}
		return nofollow
			? 'index, nofollow'
			: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
	});

	const jsonLdList = $derived<JsonLdNode[]>(
		jsonLd ? ( Array.isArray( jsonLd ) ? jsonLd : [ jsonLd ] ) : []
	);

	const jsonLdScripts = $derived<string[]>(
		jsonLdList.map( ( schema: JsonLdNode ): string =>
			`<script type="application/ld+json">${ serializeJsonLd( schema ) }</` + 'script>'
		)
	);
</script>

<svelte:head>
	<title>{ title }</title>
	<meta name="description" content={ resolvedDescription } />
	<meta name="robots" content={ robotsContent } />
	<link rel="canonical" href={ resolvedCanonical } />

	<!-- Open Graph -->
	<meta property="og:type" content={ ogType } />
	<meta property="og:site_name" content={ seoConfig.siteName } />
	<meta property="og:locale" content={ seoConfig.locale } />
	<meta property="og:title" content={ title } />
	<meta property="og:description" content={ resolvedDescription } />
	<meta property="og:url" content={ resolvedCanonical } />
	<meta property="og:image" content={ resolvedImage } />
	<meta property="og:image:alt" content={ imageAlt } />

	{#if ( ogType === 'product' && productPrice !== null )}
		<meta property="product:price:amount" content={ String( productPrice ) } />
		<meta property="product:price:currency" content={ productCurrency } />
		{#if ( productAvailability )}
			<meta property="product:availability" content={ productAvailability } />
		{/if}
	{/if}

	<!-- Twitter Card -->
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={ title } />
	<meta name="twitter:description" content={ resolvedDescription } />
	<meta name="twitter:image" content={ resolvedImage } />
	<meta name="twitter:image:alt" content={ imageAlt } />

	{#each jsonLdScripts as scriptTag}
		{@html scriptTag}
	{/each}
</svelte:head>
