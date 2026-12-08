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
			class="glow-interactive glow-pill-soft-hover p-2 rounded-full border border-border text-secondary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer select-none shadow-xs"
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
						class="glow-interactive w-7 h-7 sm:w-8 sm:h-8 rounded-full border text-xs font-semibold font-mono cursor-pointer select-none { page === p ? 'glow-pill-active text-white' : 'glow-pill-soft-hover border-transparent text-secondary hover:text-primary' }"
					>
						<span aria-hidden="true" class="glow-shimmer"></span>
						<span class="relative z-10">{ p }</span>
					</button>
				{/if}
			{/each}
		</div>

		<button
			type="button"
			disabled={ page >= totalPages }
			onclick={ () => onPageChange?.( page + 1 ) }
			class="glow-interactive glow-pill-soft-hover p-2 rounded-full border border-border text-secondary hover:text-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer select-none shadow-xs"
			aria-label="Página siguiente"
		>
			<ChevronRight class="w-3.5 h-3.5" />
		</button>
	</div>
{/if}
