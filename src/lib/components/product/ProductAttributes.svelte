<script lang="ts">
	import { SlidersHorizontal } from '@lucide/svelte';
	import type { ProductWithRelations } from '$lib/types';

	interface Props {
		product : ProductWithRelations;
		class?  : string;
	}

	let {
		product,
		class : className = '',
	}: Props = $props();
</script>

<div class="glow-card flex flex-col gap-4 rounded-3xl p-6 bg-subtle border border-border { className }">
	<div class="flex items-center gap-2.5">
		<span class="w-7 h-7 rounded-xl bg-gold-500/12 border border-gold-500/30 text-gold-600 dark:text-gold-500 flex items-center justify-center shrink-0">
			<SlidersHorizontal class="w-3.5 h-3.5" />
		</span>
		<h2 class="font-bold text-gold-600 dark:text-gold-500">
			Ficha Técnica & Detalles
		</h2>
	</div>

	<dl class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
		<div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-base/80 dark:bg-elevated/70 border border-border/80">
			<dt class="text-secondary font-medium">Marca</dt>
			<dd class="font-semibold text-primary text-right">{ product.brand?.name ?? '-' }</dd>
		</div>

		<div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-base/80 dark:bg-elevated/70 border border-border/80">
			<dt class="text-secondary font-medium">Categoría</dt>
			<dd class="font-semibold text-primary text-right">{ product.category?.name ?? '-' }</dd>
		</div>

		<div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-base/80 dark:bg-elevated/70 border border-border/80">
			<dt class="text-secondary font-medium">Subcategoría</dt>
			<dd class="font-semibold text-primary text-right">{ product.subcategory?.name ?? '-' }</dd>
		</div>

		<div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-base/80 dark:bg-elevated/70 border border-border/80">
			<dt class="text-secondary font-medium">Género</dt>
			<dd class="font-semibold text-primary text-right capitalize">{ product.gender.toLowerCase() }</dd>
		</div>

		{#each product.attributes ?? [] as attr ( attr.option?.id ?? attr.definition?.id )}
			{#if ( attr.definition && attr.option )}
				<div class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-base/80 dark:bg-elevated/70 border border-border/80">
					<dt class="text-secondary font-medium">{ attr.definition.name }</dt>
					<dd class="font-semibold text-primary text-right">{ attr.option.displayValue }</dd>
				</div>
			{/if}
		{/each}
	</dl>
</div>