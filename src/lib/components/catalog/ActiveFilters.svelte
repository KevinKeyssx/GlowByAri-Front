<script lang="ts">
	import { X, Sparkles } from '@lucide/svelte';
	import {
		COLOR_FAMILY_LABELS,
		type CatalogFilters,
		type ColorFamily,
		type Gender,
	} from '$lib/types';
	import { countActiveFilters } from '$lib/utils/filters';

	interface Props {
		filters                  : CatalogFilters;
		onRemoveQuery?           : () => void;
		onRemoveCategory?        : () => void;
		onRemoveSubcategory?     : () => void;
		onRemoveGender?          : ( gender: Gender ) => void;
		onRemoveBrand?           : ( brandSlug: string ) => void;
		onRemoveColor?           : ( colorFamily: string ) => void;
		onRemoveSize?            : ( size: string ) => void;
		onRemovePriceRange?      : () => void;
		onRemoveAttributeOption? : ( slug: string, value: string ) => void;
		onRemoveOnlyOnSale?      : () => void;
		onRemoveOnlyInStock?     : () => void;
		class?                   : string;
	}

	let {
		filters,
		onRemoveQuery,
		onRemoveCategory,
		onRemoveSubcategory,
		onRemoveGender,
		onRemoveBrand,
		onRemoveColor,
		onRemoveSize,
		onRemovePriceRange,
		onRemoveAttributeOption,
		onRemoveOnlyOnSale,
		onRemoveOnlyInStock,
		class : className = '',
	}: Props = $props();

	const activeCount = $derived( countActiveFilters( filters ) );
</script>

{#if ( activeCount > 0 )}
	<div class="flex flex-wrap items-center gap-1.5 sm:gap-2 { className }">
		<span class="text-xs font-semibold text-muted-text flex items-center gap-1 mr-0.5">
			<Sparkles class="w-3 h-3 text-gold-500" />
			<span>Filtros ({ activeCount }):</span>
		</span>

		<!-- Search query chip -->
		{#if ( filters.query )}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/12 text-rose-500 border border-rose-400/35">
				<span>"{ filters.query }"</span>
				<button
					type="button"
					onclick={ onRemoveQuery }
					aria-label="Quitar filtro de búsqueda"
					class="p-0.5 hover:bg-rose-500/20 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/if}

		<!-- Category chip -->
		{#if ( filters.categorySlug )}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
				<span>Cat: { filters.categorySlug }</span>
				<button
					type="button"
					onclick={ onRemoveCategory }
					aria-label="Quitar categoría"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/if}

		<!-- Subcategory chip -->
		{#if ( filters.subcategorySlug )}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
				<span>Subcat: { filters.subcategorySlug }</span>
				<button
					type="button"
					onclick={ onRemoveSubcategory }
					aria-label="Quitar subcategoría"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/if}

		<!-- Genders -->
		{#each filters.genders as gen}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
				<span class="capitalize">{ gen.toLowerCase() }</span>
				<button
					type="button"
					onclick={ () => onRemoveGender?.( gen ) }
					aria-label="Quitar filtro de género"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/each}

		<!-- Brands -->
		{#each filters.brandSlugs as b}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
				<span class="capitalize">{ b }</span>
				<button
					type="button"
					onclick={ () => onRemoveBrand?.( b ) }
					aria-label="Quitar marca"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/each}

		<!-- Colors -->
		{#each filters.colorFamilies as c}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
				<span class="capitalize">{ COLOR_FAMILY_LABELS[ c as ColorFamily ] ?? c.replace( /[_-]+/g, ' ' ).toLowerCase() }</span>
				<button
					type="button"
					onclick={ () => onRemoveColor?.( c ) }
					aria-label="Quitar color"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/each}

		<!-- Sizes -->
		{#each filters.sizes as s}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
				<span>Talla { s }</span>
				<button
					type="button"
					onclick={ () => onRemoveSize?.( s ) }
					aria-label="Quitar talla"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/each}

		<!-- Price range -->
		{#if ( filters.priceMin !== null || filters.priceMax !== null )}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary font-mono">
				<span>${ filters.priceMin ?? 0 } - ${ filters.priceMax ?? '∞' }</span>
				<button
					type="button"
					onclick={ onRemovePriceRange }
					aria-label="Quitar rango de precio"
					class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/if}

		<!-- Dynamic attributes -->
		{#each Object.entries( filters.attributes ) as [ slug, vals ]}
			{#each vals as val}
				<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-elevated border border-border text-primary">
					<span class="capitalize">{ slug }: { val }</span>
					<button
						type="button"
						onclick={ () => onRemoveAttributeOption?.( slug, val ) }
						aria-label="Quitar atributo"
						class="p-0.5 hover:bg-rose-500/15 hover:text-rose-500 rounded-full cursor-pointer transition-colors"
					>
						<X class="w-3 h-3" />
					</button>
				</span>
			{/each}
		{/each}

		<!-- Only on sale -->
		{#if ( filters.onlyOnSale )}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-gold-500/15 text-gold-600 dark:text-gold-400 border border-gold-500/35">
				<span>Solo Ofertas</span>
				<button
					type="button"
					onclick={ onRemoveOnlyOnSale }
					aria-label="Quitar filtro de ofertas"
					class="p-0.5 hover:bg-gold-500/20 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/if}

		<!-- Only in stock -->
		{#if ( filters.onlyInStock )}
			<span class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/35">
				<span>En Stock</span>
				<button
					type="button"
					onclick={ onRemoveOnlyInStock }
					aria-label="Quitar filtro de stock"
					class="p-0.5 hover:bg-emerald-500/20 rounded-full cursor-pointer transition-colors"
				>
					<X class="w-3 h-3" />
				</button>
			</span>
		{/if}
	</div>
{/if}
