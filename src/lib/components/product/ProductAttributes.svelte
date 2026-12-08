<script lang="ts">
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
	<h2 class="font-display font-bold text-base">
		Ficha Técnica & Detalles
	</h2>

	<dl class="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5 text-xs">
		<div class="flex items-center justify-between pb-2 border-b border-border/60">
			<dt class="text-muted-text font-medium">Marca</dt>
			<dd class="font-semibold text-primary">{ product.brand?.name ?? '-' }</dd>
		</div>

		<div class="flex items-center justify-between pb-2 border-b border-border/60">
			<dt class="text-muted-text font-medium">Categoría</dt>
			<dd class="font-semibold text-primary">{ product.category?.name ?? '-' }</dd>
		</div>

		<div class="flex items-center justify-between pb-2 border-b border-border/60">
			<dt class="text-muted-text font-medium">Subcategoría</dt>
			<dd class="font-semibold text-primary">{ product.subcategory?.name ?? '-' }</dd>
		</div>

		<div class="flex items-center justify-between pb-2 border-b border-border/60">
			<dt class="text-muted-text font-medium">Género</dt>
			<dd class="font-semibold text-primary capitalize">{ product.gender.toLowerCase() }</dd>
		</div>

		{#each product.attributes ?? [] as attr ( attr.option?.id ?? attr.definition?.id )}
			{#if ( attr.definition && attr.option )}
				<div class="flex items-center justify-between pb-2 border-b border-border/60">
					<dt class="text-muted-text font-medium">{ attr.definition.name }</dt>
					<dd class="font-semibold text-primary">{ attr.option.displayValue }</dd>
				</div>
			{/if}
		{/each}
	</dl>
</div>
