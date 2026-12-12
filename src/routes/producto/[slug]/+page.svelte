<script lang="ts">
	import { page } from '$app/state';
	import type { PageData } from './$types';
	import { Sparkles, Truck, ChevronRight } from '@lucide/svelte';
	import {
		createProductQuery,
		createCatalogQuery,
	}                           from '$lib/queries/catalog.queries';
	import {
		DEFAULT_FILTERS,
		type ProductVariant,
		type VariantImageResponse,
	}                           from '$lib/types';
	import { seoConfig }        from '$lib/config/seo';
	import {
		buildBreadcrumbSchema,
		buildProductSchema,
		getProductPrimarySeoImage,
		type BreadcrumbItem,
		type JsonLdNode,
	}                           from '$lib/utils/seo';
	import {
		groupByColorFamily,
		getProductFallbackImages,
		type ColorGroup,
	}                           from '$lib/utils/colors';
	import {
		getVariantEffectivePrice,
		getVariantOriginalPrice,
	}                           from '$lib/utils/price';
	import SeoHead              from '$lib/components/seo/SeoHead.svelte';
	import ProductGallery       from '$lib/components/product/ProductGallery.svelte';
	import ProductPrice         from '$lib/components/product/ProductPrice.svelte';
	import ProductColorPicker   from '$lib/components/product/ProductColorPicker.svelte';
	import ProductSizePicker    from '$lib/components/product/ProductSizePicker.svelte';
	import ProductAttributes    from '$lib/components/product/ProductAttributes.svelte';
	import RelatedProducts      from '$lib/components/product/RelatedProducts.svelte';
	import Skeleton             from '$lib/components/ui/Skeleton.svelte';
	import FavoriteButton       from '$lib/components/ui/FavoriteButton.svelte';
	import TelegramButton       from '$lib/components/ui/TelegramButton.svelte';

	interface Props {
		data : PageData;
	}

	let { data }: Props = $props();

	const slug          = $derived<string>( page.params.slug! );
	const productQuery  = createProductQuery(
		() => slug,
		() => ( data.product?.slug === slug ? data.product : undefined ),
	);
	const product       = $derived( productQuery.data ?? ( data.product?.slug === slug ? data.product : null ) );
	const catalogQuery  = createCatalogQuery( () => DEFAULT_FILTERS );

	// Color groups
	const colorGroups = $derived<ColorGroup[]>(
		product ? groupByColorFamily( product.variants, product.slug ) : []
	);

	// Active selected color ID
	let selectedColorId = $state<string | null>( null );

	// Active selected size
	let selectedSize = $state<string | null>( null );

	// Auto-select first color when product loads
	$effect( () => {
		if ( colorGroups.length > 0 && ( !selectedColorId || !colorGroups.some( ( g: ColorGroup ): boolean => g.colorId === selectedColorId ) ) ) {
			selectedColorId = colorGroups[ 0 ].colorId;
		}
	});

	// Active variants for currently selected color
	const activeVariants = $derived<ProductVariant[]>(
		product
			? product.variants.filter( ( v: ProductVariant ): boolean =>
				selectedColorId ? v.color.id === selectedColorId : true,
			)
			: []
	);

	// Auto-select first available size when color/variants change
	$effect( () => {
		if ( activeVariants.length > 0 ) {
			const hasCurrent: boolean = activeVariants.some( ( v: ProductVariant ): boolean => v.size.name === selectedSize && v.stock > 0 );

            if ( !hasCurrent ) {
				const firstInStock: ProductVariant | undefined = activeVariants.find( ( v: ProductVariant ): boolean => v.stock > 0 );
				selectedSize = firstInStock?.size.name ?? activeVariants[ 0 ].size.name;
			}
		}
	});

	// Active variant selected (size + color)
	const selectedVariant = $derived<ProductVariant | undefined>(
		activeVariants.find( ( v: ProductVariant ): boolean => v.size.name === selectedSize )
	);


    const selectedColorGroup = $derived<ColorGroup | undefined>(
		colorGroups.find( ( g: ColorGroup ): boolean => g.colorId === ( selectedColorId ?? colorGroups[ 0 ]?.colorId ) )
	);


    const selectedColorName = $derived<string | null>(
		selectedColorGroup?.colorName ?? null
	);

	// Galería para el color seleccionado (con fallback a la primera galería disponible del producto)
	const galleryImages = $derived.by<VariantImageResponse[]>( (): VariantImageResponse[] => {
		if ( selectedColorGroup && selectedColorGroup.images.length > 0 ) {
			return selectedColorGroup.images;
		}

		if ( product ) {
			return getProductFallbackImages( product.variants, product.slug );
		}

		return [];
	});

	// Effective & original price of active variant or base price
	const effectivePrice = $derived.by<number>( (): number => {
		if ( !product ) return 0;

        if ( selectedVariant ) return getVariantEffectivePrice( selectedVariant, product );

        return product.discountPrice ?? product.basePrice;
	});


	const originalPrice = $derived.by<number>( (): number => {
		if ( !product ) return 0;

        if ( selectedVariant ) return getVariantOriginalPrice( selectedVariant, product );

        return product.basePrice;
	});

	const totalProductStock = $derived<number>(
		product && product.variants.length > 0
			? product.variants.reduce( ( sum: number, v: ProductVariant ): number => sum + Math.max( 0, Number( v.stock ) || 0 ), 0 )
			: 1
	);

	const productSeoTitle = $derived<string>(
		product
			? `${ product.name }${ product.brand?.name ? ` - ${ product.brand.name }` : '' } | ${ seoConfig.siteName }`
			: `Producto no disponible | ${ seoConfig.siteName }`
	);

	const productSeoDescription = $derived<string>(
		product
			? ( product.description?.trim() || `Compra ${ product.name } en ${ seoConfig.siteName }. Consulta tallas, colores y disponibilidad.` )
			: 'El producto solicitado no está disponible actualmente en GlowByAri.'
	);

	const productBreadcrumbs = $derived.by<BreadcrumbItem[]>( (): BreadcrumbItem[] => {
		const items: BreadcrumbItem[] = [
			{ name: 'Inicio',   path: '/' },
			{ name: 'Catálogo', path: '/catalogo' },
		];

		if ( product?.category ) {
			items.push({
				name : product.category.name,
				path : `/catalogo?cat=${ product.category.slug }`,
			});
		}

		if ( product ) {
			items.push({
				name : product.name,
				path : `/producto/${ product.slug }`,
			});
		}

		return items;
	});

	const productJsonLd = $derived<JsonLdNode[] | undefined>(
		product
			? [
				buildProductSchema( product ),
				buildBreadcrumbSchema( productBreadcrumbs ),
			]
			: undefined
	);
</script>

{#if ( product )}
	<SeoHead
		title={ productSeoTitle }
		description={ productSeoDescription }
		canonicalPath="/producto/{ product.slug }"
		ogType="product"
		image={ getProductPrimarySeoImage( product ) }
		imageAlt="{ product.name } — { seoConfig.siteName }"
		productPrice={ effectivePrice }
		productCurrency={ seoConfig.defaultCurrency }
		productAvailability={ totalProductStock > 0 ? 'instock' : 'oos' }
		jsonLd={ productJsonLd }
	/>
{:else if ( productQuery.isPending )}
	<SeoHead
		title="Cargando producto | { seoConfig.siteName }"
		description={ seoConfig.defaultDescription }
		canonicalPath="/producto/{ slug }"
		noindex={ true }
	/>
{:else}
	<SeoHead
		title="Producto no encontrado | { seoConfig.siteName }"
		description="El producto que buscas ya no está disponible en GlowByAri."
		canonicalPath="/producto/{ slug }"
		noindex={ true }
		nofollow={ true }
	/>
{/if}

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
	<!-- Breadcrumbs -->
	<nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-muted-text">
		<a href="/" class="hover:text-primary transition-colors">Inicio</a>

		<ChevronRight class="w-3.5 h-3.5" />

		<a href="/catalogo" class="hover:text-primary transition-colors">Catálogo</a>

		<ChevronRight class="w-3.5 h-3.5" />

		{#if ( product )}
			{#if ( product.category )}
				<a
					href="/catalogo?cat={ product.category.slug }"
					class="hover:text-primary transition-colors capitalize"
				>
					{ product.category.name }
				</a>

				<ChevronRight class="w-3.5 h-3.5" />
			{/if}

			<span class="text-primary font-medium truncate max-w-xs">{ product.name }</span>
		{:else}
			<Skeleton class="h-3 w-24 rounded-sm" />
		{/if}
	</nav>

	<!-- Main Product Section -->
	{#if ( productQuery.isPending )}
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
			<Skeleton class="aspect-3/4 w-full rounded-3xl" />
			<div class="space-y-6">
				<Skeleton class="h-6 w-32 rounded-full" />
				<Skeleton class="h-10 w-3/4 rounded-xl" />
				<Skeleton class="h-8 w-40 rounded-xl" />
				<Skeleton class="h-24 w-full rounded-2xl" />
				<Skeleton class="h-14 w-full rounded-full" />
			</div>
		</div>
	{:else if ( productQuery.isError || !product )}
		<div class="py-20 text-center space-y-4">
			<h1 class="text-2xl font-bold font-display text-primary">Producto no encontrado</h1>
			<p class="text-muted-text text-sm max-w-md mx-auto">
				El producto que buscas ya no está disponible o el enlace no es válido.
			</p>
			<a
				href="/catalogo"
				class="glow-interactive glow-pill-active group inline-flex items-center justify-center px-6 py-3 rounded-full border font-medium text-xs"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>
				<span class="relative z-10">Volver al catálogo</span>
			</a>
		</div>
	{:else}
		<div class="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
			<!-- Left: Gallery -->
			<div class="w-full">
				<ProductGallery
					images={ galleryImages }
					colorFamily={ selectedColorId }
					productName={ product.name }
				/>
			</div>

			<!-- Right: Product Info & Actions -->
			<div class="space-y-6">
				<!-- Brand & Tags -->
				<div class="space-y-2">
					<div class="flex items-center justify-between">
						<span class="text-xs font-bold uppercase tracking-wider text-rose-500">
							{ product.brand?.name ?? '' }
						</span>

						<div class="flex items-center gap-1.5">
							<span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-elevated text-secondary uppercase">
								{ product.gender }
							</span>
							{#if ( product.isFeatured )}
								<span class="glow-pill-active px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1">
									<Sparkles class="w-2.5 h-2.5 glow-sparkle" />
									Glow
								</span>
							{/if}
						</div>
					</div>

					<h1 class="font-display font-bold text-2xl sm:text-3xl lg:text-4xl text-primary leading-tight">
						{ product.name }
					</h1>
				</div>

				<!-- Price -->
				<div class="py-2 border-y border-border">
					<ProductPrice
						{ effectivePrice }
						{ originalPrice }
						size="xl"
					/>
				</div>

				<!-- Description -->
				<p class="text-xs sm:text-sm text-secondary leading-relaxed">
					{ product.description }
				</p>

				<!-- Color Picker -->
				{#if ( colorGroups.length > 0 )}
					<ProductColorPicker
						{ colorGroups }
						selected={ selectedColorId ?? colorGroups[ 0 ].colorId }
						onSelect={ ( colorId ) => ( selectedColorId = colorId ) }
					/>
				{/if}

				<!-- Size Picker -->
				{#if ( activeVariants.length > 0 )}
					<ProductSizePicker
						variants={ activeVariants }
						selected={ selectedSize }
						onSelect={ ( s ) => ( selectedSize = s ) }
					/>
				{/if}

				<!-- Actions: Telegram & Favorite -->
				<div class="flex items-center gap-3 pt-2">
					<div class="flex-1">
						<TelegramButton
							{ product }
							selectedColor={ selectedColorName }
							{ selectedSize }
							variant="full"
							size="lg"
							label="Encargar por Telegram"
						/>
					</div>

					<FavoriteButton
						productId={ product.id }
						productName={ product.name }
						size="lg"
					/>
				</div>

				<!-- Guarantees Pills -->
				<div class="glow-card grid grid-cols-3 gap-3 p-4 rounded-2xl bg-subtle border border-border text-center text-[11px] text-secondary">
					<div class="flex flex-col items-center gap-1">
						<div class="glow-icon-box w-8 h-8 rounded-xl bg-sky-500/10 border border-sky-400/25 flex items-center justify-center">
							<svg
								viewBox="0 0 24 24"
								fill="currentColor"
								class="w-4 h-4 text-sky-500"
								aria-hidden="true"
							>
								<path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.313 4.674c.46 0 .663-.211.921-.46l2.211-2.15 4.599 3.397c.848.467 1.457.227 1.668-.785l3.019-14.228c.309-1.239-.473-1.8-1.282-1.434z"/>
							</svg>
						</div>
						<span>Atención Telegram</span>
					</div>
					<div class="flex flex-col items-center gap-1">
						<div class="glow-icon-box w-8 h-8 rounded-xl bg-rose-500/10 border border-rose-400/25 flex items-center justify-center">
							<Truck class="w-4 h-4 text-rose-500" />
						</div>
						<span>{ seoConfig.location.shippingLabel }</span>
					</div>
					<div class="flex flex-col items-center gap-1">
						<div class="glow-icon-box w-8 h-8 rounded-xl bg-gold-500/10 border border-gold-400/25 flex items-center justify-center">
							<Sparkles class="w-4 h-4 text-gold-500 glow-sparkle" />
						</div>
						<span>Prendas Exclusivas</span>
					</div>
				</div>

				<!-- Ficha Técnica -->
				<ProductAttributes { product } />
			</div>
		</div>

		<!-- Related Products -->
		{#if ( product.category && ( catalogQuery.data?.products || data.relatedProducts.length > 0 ) )}
			<RelatedProducts
				currentProductId={ product.id }
				categorySlug={ product.category.slug }
				allProducts={ catalogQuery.data?.products ?? data.relatedProducts }
			/>
		{/if}
	{/if}
</div>
