<script lang="ts">
	import { Sparkles, Flame } from '@lucide/svelte';
	import {
		getEffectivePrice,
		getVariantEffectivePrice,
		getVariantOriginalPrice,
		getVariantHasDiscount,
		calcDiscountPercent,
		hasDiscount,
	} from '$lib/utils/price';
	import type {
		ProductWithRelations,
		ProductVariant,
		VariantImageResponse,
	} from '$lib/types';
	import { currencyStore } from '$lib/stores/currency.svelte';
	import { convertAmount, formatMoney } from '$lib/utils/currency';
	import {
		groupByColorFamily,
		getVariantPrimaryImage,
		getProductFallbackImages,
		type ColorGroup,
	} from '$lib/utils/colors';
	import FavoriteButton from '$lib/components/ui/FavoriteButton.svelte';
	import TelegramButton from '$lib/components/ui/TelegramButton.svelte';
	import Tooltip from '$lib/components/ui/Tooltip.svelte';

	interface Props {
		product : ProductWithRelations;
		class?  : string;
	}

	interface DragScrollAction {
		destroy : () => void;
	}

	let {
		product,
		class : className = '',
	}: Props = $props();

	const colorGroups = $derived<ColorGroup[]>(
		groupByColorFamily( product.variants || [], product.slug )
	);

	let activeColorId = $state<string | null>( null );
	let selectedSize  = $state<string | null>( null );

	$effect( () => {
		const groups: ColorGroup[] = colorGroups;
		if ( groups.length === 0 ) {
			activeColorId = null;
			return;
		}
		if ( !activeColorId || !groups.some( ( g: ColorGroup ): boolean => g.colorId === activeColorId ) ) {
			activeColorId = groups[ 0 ].colorId;
		}
	});

	const activeColorGroup = $derived<ColorGroup | undefined>(
		colorGroups.find( ( g: ColorGroup ): boolean => g.colorId === activeColorId ) ?? colorGroups[ 0 ]
	);

	const activeVariants = $derived<ProductVariant[]>(
		activeColorGroup
			? activeColorGroup.variants
			: ( product.variants || [] )
	);

	const activeColorName = $derived<string>(
		activeColorGroup?.colorName ?? 'Único'
	);

	const hasSelectedSize = $derived<boolean>(
		activeVariants.some( ( v: ProductVariant ): boolean => v.size.name === selectedSize )
	);

	const resolvedVariant = $derived<ProductVariant | null>(
		hasSelectedSize
			? ( activeVariants.find( ( v: ProductVariant ): boolean => v.size.name === selectedSize ) ?? null )
			: ( activeVariants.find( ( v: ProductVariant ): boolean => v.stock > 0 ) ?? activeVariants[ 0 ] ?? null )
	);

	const resolvedSize = $derived<string | null>(
		resolvedVariant?.size.name ?? null
	);

	const selectSize = ( size: string ): void => {
		selectedSize = size;
	};

	const selectColor = ( colorId: string ): void => {
		activeColorId = colorId;
	};

	// Imagen reactiva desde el nuevo contrato por variantes
	const primaryImage = $derived.by<VariantImageResponse | null>( (): VariantImageResponse | null => {
		const variantImg: VariantImageResponse | null = getVariantPrimaryImage( resolvedVariant, product.slug );
		if ( variantImg ) return variantImg;

		if ( activeColorGroup?.primaryImage ) {
			return activeColorGroup.primaryImage;
		}

		const fallbackImages: VariantImageResponse[] = getProductFallbackImages( product.variants, product.slug );
		return fallbackImages[ 0 ] ?? null;
	});

	// Regla de Stock: NO mostrar el número si hay > 5; solo mostrar si <= 5 con ícono de fuego
	const activeVariantStock = $derived<number>(
		resolvedVariant ? ( Number( resolvedVariant.stock ) || 0 ) : ( activeColorGroup?.totalStock ?? 0 )
	);

	const isColorOutOfStock = $derived<boolean>(
		activeColorGroup
			? activeColorGroup.totalStock <= 0
			: ( activeVariants.length > 0 && activeVariants.every( ( v: ProductVariant ): boolean => v.stock <= 0 ) )
	);

	const isLowStock = $derived<boolean>(
		activeVariantStock > 0 && activeVariantStock <= 5
	);

	// Precios reactivos en moneda activa
	const effectiveClpPrice = $derived<number>(
		resolvedVariant
			? getVariantEffectivePrice( resolvedVariant, product )
			: getEffectivePrice( product )
	);

	const baseClpPrice = $derived<number>(
		resolvedVariant
			? getVariantOriginalPrice( resolvedVariant, product )
			: product.basePrice
	);

	const isDiscounted = $derived<boolean>(
		resolvedVariant
			? getVariantHasDiscount( resolvedVariant, product )
			: hasDiscount( product )
	);

	const displayPrice = $derived<string>(
		formatMoney(
			convertAmount( effectiveClpPrice, 'CLP', currencyStore.active ),
			currencyStore.active,
		)
	);

	const displayBasePrice = $derived<string | null>(
		isDiscounted
			? formatMoney(
				convertAmount( baseClpPrice, 'CLP', currencyStore.active ),
				currencyStore.active,
			)
			: null
	);

	const discountPercent = $derived<number>(
		isDiscounted
			? calcDiscountPercent( baseClpPrice, effectiveClpPrice )
			: 0
	);

	// Drag-to-scroll action for size chips
	const dragScroll = ( node: HTMLElement ): DragScrollAction => {
		let isDown: boolean = false;
		let startX: number = 0;
		let startScrollLeft: number = 0;
		let hasDragged: boolean = false;
		let dragTimer: ReturnType<typeof setTimeout> | null = null;
		const DRAG_THRESHOLD: number = 8;

		const onMouseDown = ( e: MouseEvent ): void => {
			if ( e.button !== 0 ) {
				return;
			}
			isDown = true;
			hasDragged = false;
			startX = e.clientX;
			startScrollLeft = node.scrollLeft;

			window.addEventListener( 'mousemove', onMouseMove );
			window.addEventListener( 'mouseup', onMouseUp );
		};

		const onMouseMove = ( e: MouseEvent ): void => {
			if ( !isDown ) {
				return;
			}
			const dx: number = e.clientX - startX;
			if ( !hasDragged && Math.abs( dx ) > DRAG_THRESHOLD ) {
				hasDragged = true;
				node.classList.add( 'cursor-grabbing' );
				node.classList.remove( 'cursor-grab' );
			}
			if ( hasDragged ) {
				node.scrollLeft = startScrollLeft - dx;
			}
		};

		const onMouseUp = (): void => {
			window.removeEventListener( 'mousemove', onMouseMove );
			window.removeEventListener( 'mouseup', onMouseUp );

			if ( !isDown ) {
				return;
			}
			isDown = false;
			node.classList.remove( 'cursor-grabbing' );
			node.classList.add( 'cursor-grab' );

			if ( hasDragged ) {
				if ( dragTimer ) {
					clearTimeout( dragTimer );
				}
				dragTimer = setTimeout( (): void => {
					hasDragged = false;
				}, 80 );
			}
		};

		const onWheel = ( e: WheelEvent ): void => {
			if ( e.deltaY !== 0 ) {
				e.preventDefault();
				node.scrollLeft += e.deltaY;
			}
		};

		const onCaptureClick = ( e: MouseEvent ): void => {
			if ( hasDragged ) {
				e.preventDefault();
				e.stopPropagation();
				e.stopImmediatePropagation();
				hasDragged = false;
			}
		};

		const onDragStart = ( e: DragEvent ): void => {
			e.preventDefault();
		};

		node.addEventListener( 'mousedown', onMouseDown );
		node.addEventListener( 'wheel', onWheel, ({ passive: false }) );
		node.addEventListener( 'click', onCaptureClick, true );
		node.addEventListener( 'dragstart', onDragStart );

		return {
			destroy : (): void => {
				if ( dragTimer ) {
					clearTimeout( dragTimer );
				}
				node.removeEventListener( 'mousedown', onMouseDown );
				window.removeEventListener( 'mousemove', onMouseMove );
				window.removeEventListener( 'mouseup', onMouseUp );
				node.removeEventListener( 'wheel', onWheel );
				node.removeEventListener( 'click', onCaptureClick, true );
				node.removeEventListener( 'dragstart', onDragStart );
			},
		};
	};
</script>

<article
	class="glow-card group flex flex-col bg-subtle border border-border/80 rounded-3xl { className }"
>
	<!-- Card Image Section -->
	<div class="relative aspect-3/4 w-full overflow-hidden bg-elevated block">
		<!-- Image Link to Product Detail -->
		<a
			href="/producto/{ product.slug }"
			class="absolute inset-0 block overflow-hidden"
			aria-label={ product.name }
		>
			{#if ( primaryImage )}
				<img
					src={ primaryImage.url }
					alt={ primaryImage.altText || `${ product.name }${ product.brand?.name ? ` de ${ product.brand.name }` : '' }` }
					width="600"
					height="800"
					loading="lazy"
					decoding="async"
					class="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
				/>
			{:else}
				<div class="w-full h-full flex items-center justify-center text-muted-text text-xs">
					Sin imagen
				</div>
			{/if}
		</a>

		<!-- Floating Badges Top Left -->
		<div class="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-10 pointer-events-none">
			{#if ( isDiscounted )}
				<span
					class="px-2.5 py-1 text-[11px] font-bold tracking-tight rounded-full bg-gold-500 text-white shadow-md shadow-gold-500/30 glow-gold"
				>
					-{ discountPercent }% OFF
				</span>
			{/if}

			{#if ( product.isFeatured )}
				<span
					class="glow-pill-active px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full border text-white flex items-center gap-1"
				>
					<span class="glow-sparkle inline-flex items-center justify-center text-amber-200">
						<Sparkles class="w-2.5 h-2.5" />
					</span>
					Glow
				</span>
			{/if}

			{#if ( isLowStock )}
				<span
					class="px-2.5 py-1 text-[10px] font-bold tracking-tight rounded-full bg-orange-600 text-white shadow-md shadow-orange-600/40 flex items-center gap-1 animate-pulse"
				>
					<Flame class="w-3 h-3 fill-amber-300 text-amber-200 shrink-0" />
					<span>{ activeVariantStock === 1 ? '¡Última unidad!' : `¡Solo quedan ${ activeVariantStock }!` }</span>
				</span>
			{:else if ( isColorOutOfStock )}
				<span
					class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-black/80 text-white/90 border border-white/15 backdrop-blur-sm"
				>
					Agotado
				</span>
			{/if}
		</div>

		<!-- Actions Top Right: Telegram & Favorite -->
		<div class="absolute top-3 right-3 flex items-center gap-1.5 z-10">
			<TelegramButton
				{ product }
				selectedColor={ activeColorName }
				selectedSize={ resolvedSize }
				variant="icon"
				size="sm"
			/>
			<FavoriteButton
				productId={ product.id }
				productName={ product.name }
				size="sm"
			/>
		</div>

		<!-- Size chips overlay on bottom hover -->
		{#if ( activeVariants.length > 0 )}
			<div
				use:dragScroll
				class="absolute bottom-2 inset-x-1 z-10 overflow-x-auto no-scrollbar opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex cursor-grab select-none py-2"
				style="scrollbar-width: none !important; scrollbar-color: transparent transparent !important; -ms-overflow-style: none !important;"
			>
				<div
					class="flex items-center gap-2 px-3 { activeVariants.length > 5 ? 'justify-start' : 'justify-center' } min-w-full w-max"
				>
					{#each activeVariants as v ( v.id )}
						{@const sizeTooltip = v.stock <= 0 ? `${ v.size.name } - Agotada` : ( v.stock <= 5 ? `${ v.size.name } - ¡Solo quedan ${ v.stock }!` : `${ v.size.name } - Disponible` )}
						<Tooltip text={ sizeTooltip }>
							<button
								type="button"
								disabled={ v.stock <= 0 }
								onclick={ () => selectSize( v.size.name ) }
								class="w-7 h-7 min-w-7 rounded-full flex items-center justify-center text-[10px] font-bold font-mono shrink-0 select-none shadow-md backdrop-blur-sm transition-all duration-200 cursor-pointer { v.stock > 0 ? ( resolvedSize === v.size.name ? 'glow-pill-active text-white ring-2 ring-amber-200/80 scale-110' : 'bg-black/85 text-white hover:scale-110 hover:bg-black hover:border hover:border-rose-400/50' ) : 'bg-black/35 text-white/30 line-through cursor-not-allowed' }"
							>
								{ v.size.name }
							</button>
						</Tooltip>
					{/each}
				</div>
			</div>
		{/if}
	</div>

	<!-- Card Body -->
	<div class="p-5 flex flex-col flex-1 justify-between gap-3">
		<div class="flex flex-col gap-1.5">
			<div class="flex items-center justify-between text-xs text-muted-text">
				<span class="font-semibold uppercase tracking-wider text-[10px] text-rose-500 truncate max-w-[50%]">
					{ product.brand?.name ?? '' }
				</span>
				<span class="text-[11px] capitalize truncate max-w-[50%]">
					{ product.subcategory?.name ?? product.category?.name ?? '' }
				</span>
			</div>

			<Tooltip text={ product.name }>
				<a
					href="/producto/{ product.slug }"
					class="font-semibold text-sm text-primary group-hover:text-rose-500 transition-colors line-clamp-1"
				>
					{ product.name }
				</a>
			</Tooltip>
		</div>

		<!-- Color Swatches & Price Footer -->
		<div class="flex flex-wrap items-center justify-between pt-2.5 border-t border-border/50 gap-x-3 gap-y-2">
			<!-- Color circles -->
			<div
				class="flex items-center gap-2.5 max-w-full overflow-x-auto no-scrollbar py-2 px-2 -my-1.5 -mx-1.5"
				style="scrollbar-width: none !important; scrollbar-color: transparent transparent !important; -ms-overflow-style: none !important;"
			>
				{#each colorGroups as group ( group.colorId )}
					<Tooltip text={ group.colorName }>
						<button
							type="button"
							onclick={ () => selectColor( group.colorId ) }
							onmouseenter={ () => selectColor( group.colorId ) }
							aria-label={ group.colorName }
							class="w-4 h-4 rounded-full border shrink-0 transition-all duration-200 cursor-pointer { activeColorId === group.colorId ? 'ring-2 ring-rose-400 ring-offset-2 ring-offset-subtle scale-110 shadow-[0_0_10px_rgba(244,114,182,0.55)]' : 'border-border/80 hover:scale-110' }"
							style="background-color: { group.colorHex };"
						></button>
					</Tooltip>
				{/each}
			</div>

			<!-- Price -->
			<div class="flex flex-col items-end ml-auto text-right leading-tight max-w-full">
				<span class="text-sm font-bold font-mono whitespace-nowrap { isDiscounted ? 'text-rose-500' : 'text-primary' }">
					{ displayPrice }
				</span>
				{#if ( displayBasePrice )}
					<span class="text-[11px] text-muted-text line-through font-mono whitespace-nowrap">
						{ displayBasePrice }
					</span>
				{/if}
			</div>
		</div>
	</div>
</article>
