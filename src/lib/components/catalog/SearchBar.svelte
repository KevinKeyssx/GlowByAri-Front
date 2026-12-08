<script lang="ts">
	import { Search, X } from '@lucide/svelte';
	import { DEBOUNCE_MS } from '$lib/config/constants';

	interface Props {
		value?       : string;
		placeholder? : string;
		onSearch?    : ( query: string ) => void;
		class?       : string;
	}

	let {
		value       = $bindable( '' ),
		placeholder = 'Buscar por prenda, zapatilla, chala, marca...',
		onSearch,
		class       : className = '',
	}: Props = $props();

	let debounceTimer: ReturnType<typeof setTimeout> | null = null;

	const handleInput = ( event: Event ): void => {
		const target = event.target as HTMLInputElement;
		value = target.value;

		if ( debounceTimer ) clearTimeout( debounceTimer );
		debounceTimer = setTimeout( () => {
			onSearch?.( value );
		}, DEBOUNCE_MS );
	};

	const clear = (): void => {
		value = '';
		if ( debounceTimer ) clearTimeout( debounceTimer );
		onSearch?.( '' );
	};

	const handleSubmit = ( event: SubmitEvent ): void => {
		event.preventDefault();
		if ( debounceTimer ) clearTimeout( debounceTimer );
		onSearch?.( value );
	};
</script>

<form
	onsubmit={ handleSubmit }
	class="relative flex items-center w-full { className }"
>
	<div class="absolute left-4 flex items-center pointer-events-none text-rose-500">
		<Search class="w-4 h-4" />
	</div>

	<input
		type="text"
		{ value }
		oninput={ handleInput }
		{ placeholder }
		class="glow-field w-full bg-elevated text-primary border border-border rounded-full py-3.5 pl-11 pr-11 text-sm placeholder:text-muted-text shadow-xs"
	/>

	{#if ( value.trim().length > 0 )}
		<button
			type="button"
			onclick={ clear }
			aria-label="Limpiar búsqueda"
			class="glow-interactive glow-pill-soft-hover absolute right-3.5 p-1 rounded-full border border-transparent text-muted-text hover:text-rose-500 cursor-pointer"
		>
			<X class="w-4 h-4" />
		</button>
	{/if}
</form>

