<script lang="ts">
	import type { PageData } from './$types';
	import { seoConfig } from '$lib/config/seo';
	import {
		buildItemListSchema,
		type JsonLdNode,
	} from '$lib/utils/seo';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';
	import HeroSection from '$lib/components/home/HeroSection.svelte';
	import GenderAccess from '$lib/components/home/GenderAccess.svelte';
	import FeaturedCategories from '$lib/components/home/FeaturedCategories.svelte';
	import FeaturedProducts from '$lib/components/home/FeaturedProducts.svelte';
	import OffersSection from '$lib/components/home/OffersSection.svelte';

	interface Props {
		data : PageData;
	}

	let { data }: Props = $props();

	const homeJsonLd = $derived<JsonLdNode[] | undefined>(
		data.featured && data.featured.length > 0
			? [ buildItemListSchema( data.featured.slice( 0, 8 ), 'Productos Destacados Glow' ) ]
			: undefined
	);
</script>

<SeoHead
	title={ seoConfig.defaultTitle }
	description={ seoConfig.defaultDescription }
	canonicalPath="/"
	ogType="website"
	jsonLd={ homeJsonLd }
/>

<div class="flex flex-col w-full">
	<HeroSection />
	<GenderAccess />
	<FeaturedCategories />
	<FeaturedProducts initialProducts={ data.featured ?? undefined } />
	<OffersSection initialProducts={ data.offers ?? undefined } />
</div>
