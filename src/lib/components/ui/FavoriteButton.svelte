<script lang="ts">
	import { Heart }    from '@lucide/svelte';
	import toast        from 'svelte-5-french-toast';

    import { favoritesStore } from '$lib/stores/favorites.svelte';

	interface Props {
		productId    : string;
		productName? : string;
		size?        : 'sm' | 'md' | 'lg';
		class?       : string;
	}

	let {
		productId,
		productName = 'Producto',
		size = 'md',
		class : className = '',
	}: Props = $props();

	const isFavorited = $derived( favoritesStore.has( productId ) );

	const sizeClasses = {
		sm : 'p-2.5',
		md : 'p-3',
		lg : 'p-4',
	};

	const iconSizes = {
		sm : 'w-4 h-4',
		md : 'w-5 h-5',
		lg : 'w-5.5 h-5.5',
	};

	const toggle = ( e: MouseEvent ): void => {
		e.preventDefault();
		e.stopPropagation();

		const added = favoritesStore.toggle( productId );
		if ( added ) {
			toast.success( `Guardado en favoritos: ${ productName }` );
		} else {
			toast( `Eliminado de favoritos: ${ productName }` );
		}
	};
</script>

<button
	type="button"
	onclick={ toggle }
	aria-label={ isFavorited ? 'Eliminar de favoritos' : 'Agregar a favoritos' }
	title={ isFavorited ? 'Eliminar de favoritos' : 'Agregar a favoritos' }
	class="glow-interactive group rounded-full border backdrop-blur-md flex items-center justify-center cursor-pointer shadow-xs { sizeClasses[ size ] } { isFavorited ? 'border-rose-400/70 bg-rose-500/15 text-rose-500 shadow-[0_0_16px_rgba(244,114,182,0.35)]' : 'border-border/70 hover:border-rose-400 bg-base/85 text-secondary hover:text-rose-500 hover:bg-base hover:shadow-[0_0_14px_rgba(244,114,182,0.25)]' } { className }"
>
	<span aria-hidden="true" class="glow-shimmer"></span>
	<span class="glow-icon-box relative z-10 inline-flex items-center justify-center">
		<Heart
			class="{ iconSizes[ size ] } transition-all duration-200 { isFavorited ? 'text-rose-500 fill-rose-500 scale-110' : '' }"
		/>
	</span>
</button>
