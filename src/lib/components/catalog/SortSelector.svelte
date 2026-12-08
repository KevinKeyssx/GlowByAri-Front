<script lang="ts">
	import { ArrowUpDown, ChevronDown } from '@lucide/svelte';
	import type { SortOption } from '$lib/types';

	interface Props {
		value    : SortOption;
		onchange : ( sort: SortOption ) => void;
		class?   : string;
	}

	let {
		value,
		onchange,
		class : className = '',
	}: Props = $props();

	let isOpen = $state( false );

	const options: Array<{ value: SortOption; label: string }> = [
		{ value: 'relevancia',  label: 'Relevancia' },
		{ value: 'precio-asc',  label: 'Precio: menor a mayor' },
		{ value: 'precio-desc', label: 'Precio: mayor a menor' },
		{ value: 'nombre-asc',  label: 'Nombre: A - Z' },
		{ value: 'nombre-desc', label: 'Nombre: Z - A' },
		{ value: 'recientes',   label: 'Más recientes' },
	];

	const activeLabel = $derived(
		options.find( ( o ) => o.value === value )?.label ?? 'Ordenar',
	);

	const select = ( option: SortOption ): void => {
		onchange( option );
		isOpen = false;
	};

	const handleClickOutside = ( event: MouseEvent ): void => {
		const target = event.target as HTMLElement;
		if ( !target.closest( '.sort-selector-container' ) ) {
			isOpen = false;
		}
	};
</script>

<svelte:window onclick={ handleClickOutside } />

<div class="relative sort-selector-container { className }">
	<button
		type="button"
		onclick={ () => ( isOpen = !isOpen ) }
		aria-expanded={ isOpen }
		class="glow-interactive glow-pill-soft-hover group inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-subtle border border-border text-xs font-medium text-secondary hover:text-primary cursor-pointer select-none shadow-xs"
	>
		<span aria-hidden="true" class="glow-shimmer"></span>
		<ArrowUpDown class="relative z-10 w-3.5 h-3.5 text-rose-500" />
		<span class="relative z-10">{ activeLabel }</span>
		<ChevronDown class="relative z-10 w-3.5 h-3.5 text-muted-text transition-transform duration-200 { isOpen ? 'rotate-180 text-rose-500' : '' }" />
	</button>

	{#if ( isOpen )}
		<div class="glow-surface-panel absolute right-0 mt-2 w-52 py-1.5 px-1 bg-base/95 backdrop-blur-md border rounded-2xl z-30 animate-in fade-in slide-in-from-top-2 duration-150 space-y-0.5">
			{#each options as opt ( opt.value )}
				<button
					type="button"
					onclick={ () => select( opt.value ) }
					class="glow-interactive w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between border cursor-pointer { value === opt.value ? 'bg-linear-to-r from-rose-500/18 to-gold-500/12 border-rose-400/30 text-rose-500 dark:text-rose-400 font-semibold' : 'border-transparent text-secondary hover:bg-rose-500/10 hover:text-rose-500' }"
				>
					<span>{ opt.label }</span>
					{#if ( value === opt.value )}
						<span class="glow-dot-active w-1.5 h-1.5 rounded-full bg-rose-500"></span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

