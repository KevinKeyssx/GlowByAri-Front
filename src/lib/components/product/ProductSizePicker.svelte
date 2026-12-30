<script lang="ts">
	import { AlertCircle, Flame } from '@lucide/svelte';

    import type {
        ProductVariant
    }               from '$lib/types';
	import Tooltip  from '$lib/components/ui/Tooltip.svelte';


    interface Props {
		variants : ProductVariant[];
		selected : string | null;
		onSelect : ( size: string ) => void;
		class?   : string;
	}


    let {
		variants,
		selected,
		onSelect,
		class : className = '',
	}: Props = $props();

	// Sorted by size.sortOrder
	const sortedVariants = $derived<ProductVariant[]>(
		[ ...variants ].sort( ( a: ProductVariant, b: ProductVariant ): number => a.size.sortOrder - b.size.sortOrder )
	);


    const selectedVariant = $derived<ProductVariant | undefined>(
		sortedVariants.find( ( v: ProductVariant ): boolean => v.size.name === selected )
	);
</script>

<div class="flex flex-col gap-2.5 { className }">
	<div class="flex items-center justify-between gap-2 text-xs">
		<span class="font-semibold text-primary/80 dark:text-secondary uppercase tracking-wider text-[11px]">
			Talla:
		</span>

        {#if ( selectedVariant )}
			<span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-elevated border border-border text-primary">
				<span class="text-secondary font-sans uppercase tracking-wider text-[10px] font-semibold">SKU:</span>
				<span>{ selectedVariant.sku }</span>
			</span>
		{/if}
	</div>

	<!-- Size Chips -->
	<div class="flex flex-wrap gap-2">
		{#each sortedVariants as v ( v.id )}
			{@const isSelected = selected === v.size.name}
			{@const isAvailable = v.stock > 0}
			{@const tooltipText = !isAvailable ? 'Sin stock' : ( v.stock <= 5 ? ( v.stock === 1 ? '¡Última unidad!' : `¡Solo quedan ${ v.stock } disponibles!` ) : 'Disponible' )}

            <Tooltip text={ tooltipText }>
				<button
					type        = "button"
					disabled    = { !isAvailable }
					onclick     = { () => onSelect( v.size.name ) }
					class       = "min-w-12 h-11 px-3.5 rounded-2xl border text-sm font-mono flex items-center justify-center select-none { !isAvailable ? 'opacity-40 line-through border-border bg-elevated/40 cursor-not-allowed text-muted-text' : isSelected ? 'glow-interactive glow-pill-active font-bold border-transparent scale-102 cursor-pointer' : 'glow-interactive glow-pill-soft-hover bg-subtle border-border text-primary cursor-pointer' }"
				>
					{ v.size.name }
				</button>
			</Tooltip>
		{/each}
	</div>

	<!-- Low stock alert (solo <= 5 con ícono de fuego) -->
	{#if ( selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5 )}
		<div class="inline-flex items-center gap-1.5 text-xs text-orange-500 font-semibold">
			<Flame class="w-4 h-4 fill-orange-500/25 text-orange-500 shrink-0" />

            <span>
				{ selectedVariant.stock === 1 ? '¡Solo queda 1 unidad en esta talla!' : `¡Solo quedan ${ selectedVariant.stock } unidades en esta talla!` }
			</span>
		</div>
	{:else if ( selectedVariant && selectedVariant.stock === 0 )}
		<div class="inline-flex items-center gap-1.5 text-xs text-rose-500 font-medium">
			<AlertCircle class="w-3.5 h-3.5" />
			<span>Esta talla está agotada temporalmente</span>
		</div>
	{/if}
</div>
