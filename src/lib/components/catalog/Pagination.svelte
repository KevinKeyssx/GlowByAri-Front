<script lang="ts">
	import { ChevronLeft, ChevronRight } from '@lucide/svelte';

	interface Props {
		page             : number;
		totalPages       : number;
		pageSize?        : number;
		onPageChange?    : ( page: number ) => void;
		onPageSizeChange?: ( pageSize: number ) => void;
		class?           : string;
	}

	let {
		page             = 1,
		totalPages       = 1,
		pageSize         = 20,
		onPageChange,
		onPageSizeChange,
		class            : className = '',
	}: Props = $props();

	const pageNumbers = $derived( (): Array<number | '...'> => {
		if ( totalPages <= 7 ) {
			return Array.from( { length: totalPages }, ( _, i ) => i + 1 );
		}
		if ( page <= 3 ) {
			return [ 1, 2, 3, 4, '...', totalPages ];
		}
		if ( page >= totalPages - 2 ) {
			return [ 1, '...', totalPages - 3, totalPages - 2, totalPages - 1, totalPages ];
		}
		return [ 1, '...', page - 1, page, page + 1, '...', totalPages ];
	} );
</script>

{#if ( totalPages > 1 )}
	<div class="flex items-center gap-1 sm:gap-1.5 { className }">
		<button
			type="button"
			disabled={ page <= 1 }
			onclick={ () => onPageChange?.( page - 1 ) }
			class="p-2 rounded-full border border-border hover:border-rose-400 text-secondary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer select-none active:scale-95 shadow-xs"
			aria-label="Página anterior"
		>
			<ChevronLeft class="w-3.5 h-3.5" />
		</button>

		<div class="flex items-center gap-1">
			{#each pageNumbers() as p, idx ( `${ p }-${ idx }` )}
				{#if ( p === '...' )}
					<span class="w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center text-xs text-muted-text select-none">
						...
					</span>
				{:else}
					<button
						type="button"
						onclick={ () => onPageChange?.( p ) }
						class="w-6 h-6 sm:w-7 sm:h-7 rounded-full text-xs font-semibold font-mono transition-all cursor-pointer select-none { page === p ? 'bg-rose-500 text-white shadow-sm glow-rose' : 'text-secondary hover:bg-elevated' }"
					>
						{ p }
					</button>
				{/if}
			{/each}
		</div>

		<button
			type="button"
			disabled={ page >= totalPages }
			onclick={ () => onPageChange?.( page + 1 ) }
			class="p-2 rounded-full border border-border hover:border-rose-400 text-secondary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer select-none active:scale-95 shadow-xs"
			aria-label="Página siguiente"
		>
			<ChevronRight class="w-3.5 h-3.5" />
		</button>
	</div>
{/if}
