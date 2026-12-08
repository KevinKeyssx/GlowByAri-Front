<script lang="ts">
	import { X, SlidersHorizontal, Sparkles } from '@lucide/svelte';
	import type { CatalogFilters } from '$lib/types';
	import FilterSidebar from './FilterSidebar.svelte';
	import Skeleton from '$lib/components/ui/Skeleton.svelte';

	interface Props {
		isOpen     : boolean;
		filters    : CatalogFilters;
		totalCount : number;
		isLoading? : boolean;
		onchange   : ( updated: Partial<CatalogFilters> ) => void;
		onReset    : () => void;
		onClose    : () => void;
	}

	let {
		isOpen = false,
		filters,
		totalCount,
		isLoading = false,
		onchange,
		onReset,
		onClose,
	}: Props = $props();
</script>

{#if ( isOpen )}
	<!-- Backdrop -->
	<button
		type="button"
		class="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 transition-opacity animate-in fade-in duration-200"
		onclick={ onClose }
		aria-label="Cerrar filtros"
	></button>

	<!-- Slide-in Drawer -->
	<div class="glow-surface-panel fixed top-0 right-0 bottom-0 w-88 max-w-[90vw] bg-subtle border-l z-50 flex flex-col animate-in slide-in-from-right duration-200">
		<!-- Header -->
		<div class="p-4 border-b border-border flex items-center justify-between">
			<div class="flex items-center gap-2">
				<SlidersHorizontal class="w-4 h-4 text-rose-500" />
				<h2 class="font-display font-bold text-gold-500">
					Filtros de Búsqueda
				</h2>
			</div>

			<button
				type="button"
				onclick={ onClose }
				aria-label="Cerrar filtros"
				class="glow-interactive glow-pill-soft-hover group relative w-8 h-8 rounded-xl bg-elevated border border-border flex items-center justify-center text-secondary hover:text-rose-500 cursor-pointer"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>
				<span class="glow-icon-box relative z-10 inline-flex items-center justify-center">
					<X class="w-4 h-4" />
				</span>
			</button>
		</div>

		<!-- Scrollable Filters Content -->
		<div class="flex-1 overflow-y-auto p-5">
			<FilterSidebar
				{ filters }
				{ onchange }
				{ onReset }
			/>
		</div>

		<!-- Bottom Action Footer -->
		<div class="p-4 border-t border-border bg-subtle flex items-center gap-3">
			<button
				type="button"
				onclick={ onReset }
				class="glow-interactive glow-pill-soft-hover flex-1 py-3 text-xs font-semibold text-secondary hover:text-primary rounded-full border border-border cursor-pointer"
			>
				Limpiar filtros
			</button>

			<button
				type="button"
				onclick={ onClose }
				class="glow-interactive glow-pill-active group flex-2 py-3 px-4 rounded-full border text-white font-semibold text-xs cursor-pointer flex items-center justify-center gap-1.5"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>
				{#if ( isLoading )}
					<Skeleton rounded="full" class="relative z-10 h-4 w-28 bg-white/30" />
				{:else}
					<Sparkles class="relative z-10 w-3.5 h-3.5 text-amber-200" />
					<span class="relative z-10">Ver { totalCount } productos</span>
				{/if}
			</button>
		</div>
	</div>
{/if}
