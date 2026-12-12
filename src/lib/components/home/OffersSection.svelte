<script lang="ts">
	import { Sparkles, ArrowRight, Tag } from '@lucide/svelte';

    import type { ProductWithRelations }    from '$lib/types';
	import { createOffersQuery }            from '$lib/queries/catalog.queries';
	import ProductCard                      from '$lib/components/catalog/ProductCard.svelte';
	import Skeleton                         from '$lib/components/ui/Skeleton.svelte';


    interface Props {
		initialProducts? : ProductWithRelations[];
		class?           : string;
	}


    let {
		initialProducts,
		class : className = '',
	}: Props = $props();


    const query = createOffersQuery( () => initialProducts );
</script>

<section class="py-16 bg-linear-to-b from-subtle/60 to-transparent { className }">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
		<!-- Banner Glow Header -->
		<div class="glow-card p-8 sm:p-10 rounded-3xl bg-linear-to-r from-rose-500/10 via-gold-500/10 to-rose-500/10 border border-gold-500/30 mb-10 flex flex-col sm:flex-row items-center justify-between gap-6 glow-gold">
			<div class="flex flex-col gap-2 text-center sm:text-left">
				<div class="glow-gold-pill-active inline-flex items-center gap-1.5 self-center sm:self-start px-3.5 py-1 rounded-full text-xs font-bold">
					<Tag class="w-3.5 h-3.5" />

                    <span>Precios Especiales de Temporada</span>
				</div>

                <h2 class="font-display font-bold text-2xl sm:text-3xl text-primary">
					Sección de Ofertas Glow
				</h2>

                <p class="text-xs sm:text-sm text-secondary max-w-lg">
					Descuentos de hasta un 30% en prendas seleccionadas. Unidades limitadas con despacho express a todo el país.
				</p>
			</div>

			<a
				href="/catalogo?oferta=1"
				class="glow-interactive glow-gold-pill-active group inline-flex items-center gap-2 px-6 py-3 rounded-full border font-semibold text-xs shrink-0"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>

                <Sparkles class="relative z-10 w-3.5 h-3.5 glow-sparkle" />

                <span class="relative z-10">Ver todas las ofertas</span>

                <ArrowRight class="relative z-10 w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
			</a>
		</div>

		<!-- Products list -->
		{#if ( query.isPending )}
			<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
				{#each Array( 4 ) as _}
					<div class="flex flex-col gap-3 rounded-3xl p-4 bg-subtle border border-border">
						<Skeleton rounded="2xl" class="aspect-3/4 w-full" />

                        <Skeleton rounded="full" class="h-4 w-1/3" />

                        <Skeleton rounded="full" class="h-5 w-3/4" />

                        <div class="flex items-center justify-between pt-2">
							<Skeleton rounded="full" class="h-4 w-16" />

                            <Skeleton rounded="full" class="h-5 w-20" />
						</div>
					</div>
				{/each}
			</div>
		{:else if ( query.data && query.data.length > 0 )}
			<div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
				{#each query.data.slice( 0, 8 ) as product ( product.id )}
					<ProductCard { product } />
				{/each}
			</div>
		{/if}
	</div>
</section>
