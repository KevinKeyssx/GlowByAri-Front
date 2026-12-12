<script lang="ts">
	import { page }         from '$app/state';
	import { goto }         from '$app/navigation';
	import { onDestroy }    from 'svelte';

    import { Search, X } from '@lucide/svelte';

	import {
        parseFilters,
		serializeFilters,
	}                               from '$lib/utils/filters';
	import type { CatalogFilters }  from '$lib/types';
    import { DEBOUNCE_MS }          from '$lib/config/constants';


    interface Props {
		variant?        : 'header' | 'full';
		placeholder?    : string;
		enableShortcut? : boolean;
		onAfterSearch?  : () => void;
		class?          : string;
	}


    let {
		variant        = 'header',
		placeholder    = 'Buscar catálogo...',
		enableShortcut = false,
		onAfterSearch,
		class          : className = '',
	}: Props = $props();


    const activeUrl   = $derived( page.shallow?.url ?? page.url );
	const isOnCatalog = $derived<boolean>( page.url.pathname === '/catalogo' );
	const urlQuery    = $derived<string>( activeUrl.searchParams.get( 'q' ) ?? '' );


    let value     = $state<string>( '' );
	let isFocused = $state<boolean>( false );
	let inputEl   = $state<HTMLInputElement | null>( null );


    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

	// Mantener el input sincronizado cuando cambia `?q=` desde chips, limpiar filtros o navegación
	$effect( () => {
		const synced: string = urlQuery;
		if ( !isFocused && value !== synced ) {
			value = synced;
		}
	});

	onDestroy( (): void => {
		if ( debounceTimer ) {
			clearTimeout( debounceTimer );
		}
	});

	const isExpanded = $derived<boolean>(
		variant === 'full' || isFocused || value.trim().length > 0
	);

	const applySearch = ( rawQuery: string, isSubmit: boolean ): void => {
		const trimmed: string = rawQuery.trim();

		if ( isOnCatalog ) {
			const currentFilters: CatalogFilters = parseFilters( new URLSearchParams( activeUrl.search ) );
			const nextFilters: CatalogFilters = {
				...currentFilters,
				query : trimmed,
				page  : 1,
			};
			const searchParams: URLSearchParams = serializeFilters( nextFilters );
			const queryStr: string              = searchParams.toString();
			const targetUrl: string             = queryStr ? `/catalogo?${ queryStr }` : '/catalogo';

			goto( targetUrl, {
				replace : true,
				shallow : true,
			});

			if ( isSubmit ) {
				onAfterSearch?.();
			}
			return;
		}

		if ( isSubmit ) {
			const targetUrl: string = trimmed
				? `/catalogo?q=${ encodeURIComponent( trimmed ) }`
				: '/catalogo';

			goto( targetUrl );
			onAfterSearch?.();
		}
	};

	const handleInput = ( event: Event ): void => {
		const target = event.target as HTMLInputElement;
		value = target.value;

		if ( debounceTimer ) {
			clearTimeout( debounceTimer );
		}

		if ( isOnCatalog ) {
			debounceTimer = setTimeout( (): void => {
				applySearch( value, false );
			}, DEBOUNCE_MS );
		}
	};

	const handleSubmit = ( event: SubmitEvent ): void => {
		event.preventDefault();
		if ( debounceTimer ) {
			clearTimeout( debounceTimer );
		}
		applySearch( value, true );
	};

	const handleClear = (): void => {
		value = '';
		if ( debounceTimer ) {
			clearTimeout( debounceTimer );
		}

		if ( isOnCatalog ) {
			applySearch( '', false );
		}

		inputEl?.focus();
	};

	const handleInputKeydown = ( event: KeyboardEvent ): void => {
		if ( event.key === 'Escape' ) {
			event.preventDefault();
			inputEl?.blur();
		}
	};

	const handleGlobalKeydown = ( event: KeyboardEvent ): void => {
		if ( !enableShortcut || !inputEl ) return;

		if ( ( event.ctrlKey || event.metaKey ) && event.key.toLowerCase() === 'f' ) {
			if ( inputEl.offsetParent === null ) return;

			event.preventDefault();
			inputEl.focus();
			inputEl.select();
		}
	};

	const wrapperLayoutClasses = $derived<string>(
		variant === 'full'
			? 'w-full'
			: ( isExpanded ? 'search-header-expanded' : 'search-header-compact' )
	);
</script>

<svelte:window onkeydown={ handleGlobalKeydown } />

<form
	onsubmit={ handleSubmit }
	role="search"
	class="search-form-expand { wrapperLayoutClasses } { className }"
>
	<div
		class="glow-interactive glow-pill-soft-hover glow-field search-pill-box group relative flex items-center w-full rounded-full bg-subtle border border-border text-xs { variant === 'full' ? 'h-10.5 px-3.5 gap-2.5' : ( isExpanded ? 'h-10.5 px-4 gap-2.5 border-rose-400/50 bg-elevated/90' : 'h-8.5 px-3.5 gap-2' ) }"
	>
		<span aria-hidden="true" class="glow-shimmer"></span>

		<button
			type="submit"
			aria-label="Buscar en el catálogo"
			class="relative z-10 inline-flex items-center justify-center text-rose-500 shrink-0 cursor-pointer"
		>
			<Search class="w-3.5 h-3.5 transition-transform duration-200 { isFocused ? 'scale-110' : '' }" />
		</button>

		<input
			bind:this={ inputEl }
			type="search"
			{ value }
			oninput={ handleInput }
			onfocus={ () => ( isFocused = true ) }
			onblur={ () => ( isFocused = false ) }
			onkeydown={ handleInputKeydown }
			placeholder={ isExpanded ? 'Buscar prenda, zapatilla, marca...' : placeholder }
			aria-label="Buscar productos en el catálogo"
			class="search-input-clean relative z-10 w-full min-w-0 bg-transparent text-primary placeholder:text-muted-text focus:outline-none text-xs"
		/>

		{#if ( value.trim().length > 0 )}
			<button
				type="button"
				onclick={ handleClear }
				aria-label="Limpiar búsqueda"
				class="relative z-10 inline-flex items-center justify-center p-0.5 rounded-full text-muted-text hover:text-rose-500 transition-colors cursor-pointer shrink-0"
			>
				<X class="w-3.5 h-3.5" />
			</button>
		{:else if ( variant === 'header' && enableShortcut )}
			<kbd class="relative z-10 hidden sm:inline-flex items-center shrink-0 text-[10px] px-1.5 py-0.5 rounded-md bg-elevated border border-border/80 text-muted-text font-mono select-none">
				Ctrl+F
			</kbd>
		{/if}
	</div>
</form>

<style>
	.search-form-expand {
		min-width  : 0;
		transition : flex-grow 0.45s cubic-bezier( 0.4, 0, 0.2, 1 );
	}

	.search-header-compact {
		flex-grow   : 0;
		flex-shrink : 1;
		flex-basis  : 13.5rem;
	}

	.search-header-expanded {
		flex-grow   : 1;
		flex-shrink : 1;
		flex-basis  : 13.5rem;
	}

	.search-pill-box {
		transition : height 0.45s cubic-bezier( 0.4, 0, 0.2, 1 ),
        padding 0.45s cubic-bezier( 0.4, 0, 0.2, 1 ),
        gap 0.45s cubic-bezier( 0.4, 0, 0.2, 1 ),
        border-color 0.35s ease,
        box-shadow 0.35s ease,
        background-color 0.35s ease,
        transform 0.32s cubic-bezier( 0.34, 1.56, 0.64, 1 );
	}

	@media ( prefers-reduced-motion: reduce ) {
		.search-form-expand,
		.search-pill-box {
			transition : none;
		}
	}

	.search-input-clean::-webkit-search-decoration,
	.search-input-clean::-webkit-search-cancel-button,
	.search-input-clean::-webkit-search-results-button,
	.search-input-clean::-webkit-search-results-decoration {
		-webkit-appearance : none;
		appearance         : none;
		display            : none;
	}
</style>
