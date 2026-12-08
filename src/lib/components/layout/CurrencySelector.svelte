<script lang="ts">
	import { ChevronDown, Coins } from '@lucide/svelte';
	import { currencyStore } from '$lib/stores/currency.svelte';
	import type { CurrencyCode } from '$lib/types';

	interface Props {
		class? : string;
	}

	let {
		class : className = '',
	}: Props = $props();

	let isOpen = $state( false );

	const toggle = (): void => {
		isOpen = !isOpen;
	};

	const selectCurrency = ( code: CurrencyCode ): void => {
		currencyStore.setCurrency( code );
		isOpen = false;
	};

	const handleClickOutside = ( event: MouseEvent ): void => {
		const target = event.target as HTMLElement;
		if ( !target.closest( '.currency-selector-container' ) ) {
			isOpen = false;
		}
	};
</script>

<svelte:window onclick={ handleClickOutside } />

<div class="relative currency-selector-container { className }">
	<button
		type="button"
		onclick={ toggle }
		aria-expanded={ isOpen }
		class="glow-interactive glow-pill-soft-hover group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-subtle border border-border text-xs font-medium text-secondary hover:text-primary cursor-pointer select-none"
	>
		<span aria-hidden="true" class="glow-shimmer"></span>
		<span class="relative z-10 text-sm">{ currencyStore.config.flag }</span>
		<span class="relative z-10 font-semibold text-primary">{ currencyStore.active }</span>
		<ChevronDown class="relative z-10 w-3.5 h-3.5 text-muted-text transition-transform duration-200 { isOpen ? 'rotate-180 text-rose-500' : '' }" />
	</button>

	{#if ( isOpen )}
		<div class="glow-surface-panel absolute right-0 mt-2 w-52 py-2 bg-base/95 backdrop-blur-md border rounded-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
			<div class="px-3.5 py-1.5 border-b border-border/50 text-[10px] font-bold uppercase tracking-wider text-muted-text flex items-center gap-1.5">
				<Coins class="w-3 h-3 text-gold-500" />
				Seleccionar Moneda
			</div>

			<div class="max-h-60 overflow-y-auto py-1 px-1 space-y-0.5">
				{#each currencyStore.currencies as c ( c.code )}
					<button
						type="button"
						onclick={ () => selectCurrency( c.code ) }
						class="glow-interactive w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between border cursor-pointer { currencyStore.active === c.code ? 'bg-linear-to-r from-rose-500/18 to-gold-500/12 border-rose-400/30 text-rose-500 dark:text-rose-400 font-semibold' : 'border-transparent text-secondary hover:bg-rose-500/10 hover:text-rose-500' }"
					>
						<span class="flex items-center gap-2">
							<span class="text-sm">{ c.flag }</span>
							<span>{ c.name }</span>
						</span>
						<span class="text-muted-text font-mono text-[11px]">{ c.code } ({ c.symbol })</span>
					</button>
				{/each}
			</div>
		</div>
	{/if}
</div>

