<script lang="ts">
	import { Heart, Sparkles, ArrowRight, Trash2 } from '@lucide/svelte';

    import { createCatalogQuery }   from '$lib/queries/catalog.queries';
	import { DEFAULT_FILTERS }      from '$lib/types';
	import { favoritesStore }       from '$lib/stores/favorites.svelte';
	import SeoHead                  from '$lib/components/seo/SeoHead.svelte';
	import ProductCard              from '$lib/components/catalog/ProductCard.svelte';
	import Skeleton                 from '$lib/components/ui/Skeleton.svelte';

	// Query catalog only when user has saved favorites (respects pageSize=120 max)
	const catalogQuery = createCatalogQuery(
		() => ({
			...DEFAULT_FILTERS,
			pageSize : 120,
		}),
		undefined,
		() => favoritesStore.count > 0,
	);

	const favoriteProducts = $derived(
		( catalogQuery.data?.products ?? [] ).filter( ( p ) => favoritesStore.has( p.id ) ),
	);

	const clearAllFavorites = (): void => {
		for ( const id of [ ...favoritesStore.items ] ) {
			favoritesStore.remove( id );
		}
	};
</script>

<SeoHead
	title="Mis Favoritos ({ favoritesStore.count }) | GlowByAri"
	description="Tus prendas y accesorios favoritos guardados en GlowByAri."
	canonicalPath="/favoritos"
	noindex={ true }
	nofollow={ true }
/>

<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
	<!-- Page Header -->
	<div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-border">
		<div class="space-y-2">
			<div class="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 border border-rose-400/25 text-rose-500">
				<Sparkles class="w-3.5 h-3.5 glow-sparkle" />

                <span>Lista de Deseos</span>
			</div>

            <div class="flex items-center gap-3">
				<h1 class="text-3xl sm:text-4xl font-display font-normal leading-snug text-primary">
					Mis Favoritos
				</h1>

                {#if ( favoritesStore.count > 0 )}
					<span class="glow-pill-active px-3 py-1 rounded-full text-sm font-bold font-mono">
						{ favoritesStore.count }
					</span>
				{/if}
			</div>

            <p class="text-xs sm:text-sm text-secondary max-w-xl">
				Tus prendas guardadas. Puedes seleccionarlas y encargarlas directamente por Telegram con tu talla y color preferidos.
			</p>
		</div>

		{#if ( favoritesStore.count > 0 )}
			<button
				type="button"
				onclick={ clearAllFavorites }
				class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-xs text-muted-text hover:text-rose-500 cursor-pointer w-fit"
			>
				<Trash2 class="w-3.5 h-3.5" />
				<span>Vaciar favoritos</span>
			</button>
		{/if}
	</div>

	<!-- Content -->
	{#if ( favoritesStore.count > 0 && catalogQuery.isPending )}
		<div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
			{#each Array( 4 ) as _}
				<div class="space-y-3">
					<Skeleton class="aspect-3/4 w-full rounded-3xl" />
					<Skeleton class="h-4 w-3/4 rounded-md" />
					<Skeleton class="h-4 w-1/2 rounded-md" />
				</div>
			{/each}
		</div>
	{:else if ( favoriteProducts.length === 0 )}
		<!-- Empty State -->
		<div class="py-16 sm:py-24 text-center max-w-md mx-auto space-y-6">
			<div class="glow-icon-box w-20 h-20 mx-auto rounded-full bg-rose-500/10 border border-rose-400/30 flex items-center justify-center text-rose-500 shadow-lg shadow-rose-500/15">
				<Heart class="w-10 h-10" />
			</div>

			<div class="space-y-2">
				<h2 class="text-2xl font-bold text-primary">
					Tu lista de favoritos está vacía
				</h2>

                <p class="text-xs sm:text-sm text-secondary leading-relaxed">
					Explora nuestro catálogo y pincha en el corazón de las prendas que más te gusten para guardarlas aquí y encargarlas por Telegram cuando quieras.
				</p>
			</div>

			<a
				href="/catalogo"
				class="glow-interactive glow-pill-active group inline-flex items-center gap-2 px-6 py-3 rounded-full border font-semibold text-xs cursor-pointer"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>
				<span class="relative z-10">Explorar Catálogo</span>
				<ArrowRight class="relative z-10 w-4 h-4" />
			</a>
		</div>
	{:else}
		<!-- Products Grid -->
		<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
			{#each favoriteProducts as product ( product.id )}
				<ProductCard { product } />
			{/each}
		</div>
	{/if}
</div>
