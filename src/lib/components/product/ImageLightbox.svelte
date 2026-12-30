<script lang="ts">
	import type { ActionReturn } from 'svelte/action';
	import {
		X,
		ChevronLeft,
		ChevronRight,
		ZoomIn,
		ZoomOut,
	} from '@lucide/svelte';
	import type { VariantImageResponse } from '$lib/types';

	interface Props {
		isOpen      : boolean;
		images      : VariantImageResponse[];
		activeIndex : number;
		productName : string;
		onClose     : () => void;
		onSelect    : ( index: number ) => void;
	}

	let {
		isOpen,
		images,
		activeIndex,
		productName,
		onClose,
		onSelect,
	}: Props = $props();

	let zoomScale  = $state<number>( 1 );
	let panX       = $state<number>( 0 );
	let panY       = $state<number>( 0 );
	let isDragging = $state<boolean>( false );

	let dragStartX: number         = 0;
	let dragStartY: number         = 0;
	let originPanX: number         = 0;
	let originPanY: number         = 0;
	let lastTapTime: number        = 0;
	let pinchStartDistance: number = 0;
	let pinchStartScale: number    = 1;

	const currentImage = $derived<VariantImageResponse | undefined>(
		images[ activeIndex ] ?? images[ 0 ]
	);

	const clampValue = ( value: number, min: number, max: number ): number =>
		Math.min( max, Math.max( min, value ) );

	const getTouchDistance = ( touches: TouchList ): number => {
		const dx: number = touches[ 0 ].clientX - touches[ 1 ].clientX;
		const dy: number = touches[ 0 ].clientY - touches[ 1 ].clientY;
		return Math.hypot( dx, dy );
	};

	const portalToBody = ( node: HTMLElement ): ActionReturn => {
		document.body.appendChild( node );

		return {
			destroy(): void {
				node.remove();
			},
		};
	};

	const resetZoom = (): void => {
		zoomScale  = 1;
		panX       = 0;
		panY       = 0;
		isDragging = false;
	};

	const toggleZoom = (): void => {
		if ( zoomScale > 1 ) {
			resetZoom();
		} else {
			zoomScale = 2.2;
			panX      = 0;
			panY      = 0;
		}
	};

	const goToPrevious = (): void => {
		if ( images.length <= 1 ) {
			return;
		}

		const nextIndex: number = ( activeIndex - 1 + images.length ) % images.length;
		onSelect( nextIndex );
	};

	const goToNext = (): void => {
		if ( images.length <= 1 ) {
			return;
		}

		const nextIndex: number = ( activeIndex + 1 ) % images.length;
		onSelect( nextIndex );
	};

	const handleBackdropClick = ( event: MouseEvent ): void => {
		if ( event.target === event.currentTarget ) {
			onClose();
		}
	};

	const handleImageDoubleClick = ( event: MouseEvent ): void => {
		event.stopPropagation();
		toggleZoom();
	};

	const handlePointerDown = ( event: PointerEvent ): void => {
		if ( zoomScale <= 1 || event.pointerType === 'touch' && event.isPrimary === false ) {
			return;
		}

		isDragging = true;
		dragStartX = event.clientX;
		dragStartY = event.clientY;
		originPanX = panX;
		originPanY = panY;

		const target = event.currentTarget as HTMLElement | null;
		target?.setPointerCapture?.( event.pointerId );
	};

	const handlePointerMove = ( event: PointerEvent ): void => {
		if ( !isDragging || zoomScale <= 1 ) {
			return;
		}

		const maxPan: number = 260 * ( zoomScale - 1 );
		const nextX: number  = originPanX + ( event.clientX - dragStartX );
		const nextY: number  = originPanY + ( event.clientY - dragStartY );

		panX = clampValue( nextX, -maxPan, maxPan );
		panY = clampValue( nextY, -maxPan, maxPan );
	};

	const handlePointerEnd = ( event: PointerEvent ): void => {
		if ( !isDragging ) {
			return;
		}

		isDragging = false;

		const target = event.currentTarget as HTMLElement | null;
		if ( target?.hasPointerCapture?.( event.pointerId ) ) {
			target.releasePointerCapture( event.pointerId );
		}
	};

	const handleTouchStart = ( event: TouchEvent ): void => {
		if ( event.touches.length === 2 ) {
			pinchStartDistance = getTouchDistance( event.touches );
			pinchStartScale    = zoomScale;
			isDragging         = false;
			return;
		}

		if ( event.touches.length === 1 ) {
			const now: number = Date.now();
			if ( now - lastTapTime < 280 ) {
				event.preventDefault();
				toggleZoom();
				lastTapTime = 0;
				return;
			}
			lastTapTime = now;
		}
	};

	const handleTouchMove = ( event: TouchEvent ): void => {
		if ( event.touches.length !== 2 || pinchStartDistance <= 0 ) {
			return;
		}

		event.preventDefault();

		const currentDistance: number = getTouchDistance( event.touches );
		const nextScale: number       = clampValue(
			pinchStartScale * ( currentDistance / pinchStartDistance ),
			1,
			3,
		);

		zoomScale = nextScale;

		if ( nextScale <= 1.02 ) {
			panX = 0;
			panY = 0;
		} else {
			const maxPan: number = 260 * ( nextScale - 1 );
			panX = clampValue( panX, -maxPan, maxPan );
			panY = clampValue( panY, -maxPan, maxPan );
		}
	};

	const handleTouchEnd = ( event: TouchEvent ): void => {
		if ( event.touches.length < 2 ) {
			pinchStartDistance = 0;
		}

		if ( zoomScale <= 1.05 ) {
			resetZoom();
		}
	};

	// Reset zoom whenever lightbox closes or active image changes
	$effect( () => {
		if ( !isOpen || activeIndex >= 0 ) {
			resetZoom();
		}
	});

	// Lock body scroll and handle keyboard shortcuts while open
	$effect( () => {
		if ( !isOpen ) {
			return;
		}

		const previousOverflow: string = document.body.style.overflow;
		document.body.style.overflow   = 'hidden';

		const handleKeydown = ( event: KeyboardEvent ): void => {
			if ( event.key === 'Escape' ) {
				onClose();
			} else if ( event.key === 'ArrowLeft' ) {
				goToPrevious();
			} else if ( event.key === 'ArrowRight' ) {
				goToNext();
			}
		};

		window.addEventListener( 'keydown', handleKeydown );

		return (): void => {
			document.body.style.overflow = previousOverflow;
			window.removeEventListener( 'keydown', handleKeydown );
		};
	});
</script>

{#if ( isOpen && currentImage )}
	<div
		use:portalToBody
		role="dialog"
		aria-modal="true"
		aria-label="Vista ampliada de { productName }"
		tabindex="-1"
		class="fixed inset-0 z-100 bg-black/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 select-none animate-in fade-in-0 duration-200"
	>
		<!-- Top bar -->
		<div class="flex items-center justify-between gap-3 z-20">
			<div class="flex items-center gap-3 min-w-0">
				<span class="font-bold text-sm sm:text-base text-white truncate">
					{ productName }
				</span>

				<span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-white/10 border border-gold-400/35 text-gold-400 shrink-0">
					{ activeIndex + 1 } / { images.length }
				</span>
			</div>

			<div class="flex items-center gap-2 shrink-0">
				<button
					type="button"
					onclick={ toggleZoom }
					aria-label={ zoomScale > 1 ? 'Alejar imagen' : 'Acercar imagen' }
					class="glow-interactive w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center cursor-pointer"
				>
					{#if ( zoomScale > 1 )}
						<ZoomOut class="w-4.5 h-4.5" />
					{:else}
						<ZoomIn class="w-4.5 h-4.5" />
					{/if}
				</button>

				<button
					type="button"
					onclick={ onClose }
					aria-label="Cerrar vista ampliada"
					class="glow-interactive w-10 h-10 rounded-full bg-white/10 hover:bg-rose-500/80 border border-white/15 text-white flex items-center justify-center cursor-pointer"
				>
					<X class="w-5 h-5" />
				</button>
			</div>
		</div>

		<!-- Center stage -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			onclick={ handleBackdropClick }
			class="relative flex-1 flex items-center justify-center overflow-hidden my-3"
		>
			{#if ( images.length > 1 )}
				<button
					type="button"
					onclick={ ( event: MouseEvent ) => { event.stopPropagation(); goToPrevious(); } }
					aria-label="Imagen anterior"
					class="glow-interactive z-20 absolute left-1 sm:left-3 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-rose-500/80 border border-white/20 text-white flex items-center justify-center cursor-pointer backdrop-blur-sm"
				>
					<ChevronLeft class="w-5 h-5" />
				</button>
			{/if}

			<div
				ondblclick={ handleImageDoubleClick }
				onpointerdown={ handlePointerDown }
				onpointermove={ handlePointerMove }
				onpointerup={ handlePointerEnd }
				onpointercancel={ handlePointerEnd }
				ontouchstart={ handleTouchStart }
				ontouchmove={ handleTouchMove }
				ontouchend={ handleTouchEnd }
				class="flex items-center justify-center will-change-transform { isDragging ? 'transition-none cursor-grabbing' : 'transition-transform duration-200 ease-out' } { zoomScale > 1 ? 'cursor-grab touch-none' : 'cursor-zoom-in' }"
				style="transform: translate3d( { panX }px, { panY }px, 0 ) scale( { zoomScale } );"
			>
				<img
					src={ currentImage.url }
					alt={ currentImage.altText || productName }
					draggable="false"
					class="max-h-[76vh] max-w-[92vw] sm:max-w-[82vw] object-contain rounded-2xl shadow-2xl pointer-events-none"
				/>
			</div>

			{#if ( images.length > 1 )}
				<button
					type="button"
					onclick={ ( event: MouseEvent ) => { event.stopPropagation(); goToNext(); } }
					aria-label="Siguiente imagen"
					class="glow-interactive z-20 absolute right-1 sm:right-3 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-black/55 hover:bg-rose-500/80 border border-white/20 text-white flex items-center justify-center cursor-pointer backdrop-blur-sm"
				>
					<ChevronRight class="w-5 h-5" />
				</button>
			{/if}
		</div>

		<!-- Bottom bar -->
		<div class="flex flex-col items-center gap-3 z-20">
			<p class="text-[11px] text-white/65 text-center">
				<span class="sm:hidden">Doble toque o pellizca para acercar</span>
				<span class="hidden sm:inline">Doble clic o botón lupa para acercar • Esc para cerrar</span>
			</p>

			{#if ( images.length > 1 )}
				<div
					class="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full px-2 py-1"
					style="scrollbar-width: none !important;"
				>
					{#each images as img, idx ( img.id )}
						<button
							type="button"
							onclick={ () => onSelect( idx ) }
							aria-label="Ver imagen { idx + 1 } de { productName }"
							aria-current={ activeIndex === idx ? 'true' : undefined }
							class="relative w-12 h-14 sm:w-14 sm:h-16 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all duration-200 { activeIndex === idx ? 'border-gold-400 ring-2 ring-gold-400/35 opacity-100 scale-105' : 'border-white/20 opacity-55 hover:opacity-100 hover:border-rose-400/70' }"
						>
							<img
								src={ img.url }
								alt={ img.altText || `${ productName } miniatura ${ idx + 1 }` }
								loading="lazy"
								decoding="async"
								class="w-full h-full object-cover object-center"
							/>
						</button>
					{/each}
				</div>
			{/if}
		</div>
	</div>
{/if}