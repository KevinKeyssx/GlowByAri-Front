<script lang="ts">
	import type { ActionReturn } from 'svelte/action';
	import { Sparkles, ImageOff, ZoomIn, Expand } from '@lucide/svelte';
	import type { VariantImageResponse } from '$lib/types';
	import ImageLightbox from './ImageLightbox.svelte';

	interface Props {
		images       : VariantImageResponse[];
		colorFamily? : string | null;
		variantKey?  : string | null;
		productName  : string;
		class?       : string;
	}

	interface TrackImageParams {
		url     : string;
		onReady : ( url: string ) => void;
		onFail  : ( url: string ) => void;
	}

	interface GalleryLayer {
		image      : VariantImageResponse;
		isIncoming : boolean;
	}

	let {
		images,
		colorFamily = null,
		variantKey  = null,
		productName,
		class : className = '',
	}: Props = $props();

	const sortedImages = $derived<VariantImageResponse[]>(
		[ ...( images || [] ) ].sort( ( a: VariantImageResponse, b: VariantImageResponse ): number => {
			if ( a.isPrimary !== b.isPrimary ) {
				return a.isPrimary ? -1 : 1;
			}

			return a.position - b.position;
		})
	);

	let activeIndex     = $state<number>( 0 );
	let loadedUrls      = $state<Record<string, boolean>>({});
	let failedUrls      = $state<Record<string, boolean>>({});
	let settledImage    = $state<VariantImageResponse | undefined>( undefined );
	let incomingVisible = $state<boolean>( false );
	let isHoverZooming  = $state<boolean>( false );
	let zoomOriginX     = $state<number>( 50 );
	let zoomOriginY     = $state<number>( 50 );
	let isLightboxOpen  = $state<boolean>( false );

	const markImageReady = ( url: string ): void => {
		loadedUrls[ url ] = true;
		delete failedUrls[ url ];
	};

	const markImageFailed = ( url: string ): void => {
		failedUrls[ url ] = true;
	};

	const trackImageLoad = (
		node: HTMLImageElement,
		params: TrackImageParams,
	): ActionReturn<TrackImageParams> => {
		let currentParams: TrackImageParams = params;

		const handleLoad = (): void => {
			currentParams.onReady( currentParams.url );
		};

		const handleError = (): void => {
			currentParams.onFail( currentParams.url );
		};

		node.addEventListener( 'load', handleLoad );
		node.addEventListener( 'error', handleError );

		if ( node.complete && node.naturalWidth > 0 ) {
			currentParams.onReady( currentParams.url );
		}

		return {
			update( nextParams: TrackImageParams ): void {
				currentParams = nextParams;

				if ( node.complete && node.naturalWidth > 0 ) {
					currentParams.onReady( currentParams.url );
				}
			},
			destroy(): void {
				node.removeEventListener( 'load', handleLoad );
				node.removeEventListener( 'error', handleError );
			},
		};
	};

	// Reset index when variant, color, or image list changes
	$effect( () => {
		if ( variantKey !== undefined || colorFamily !== undefined || sortedImages.length >= 0 ) {
			activeIndex = 0;
		}
	});

	const currentImage = $derived<VariantImageResponse | undefined>(
		sortedImages[ activeIndex ] ?? sortedImages[ 0 ]
	);

	const incomingImage = $derived<VariantImageResponse | undefined>(
		currentImage && currentImage.url !== settledImage?.url
			? currentImage
			: undefined
	);

	const isIncomingLoading = $derived<boolean>(
		Boolean( incomingImage && !loadedUrls[ incomingImage.url ] && !failedUrls[ incomingImage.url ] )
	);

	const isIncomingFailed = $derived<boolean>(
		Boolean( incomingImage && failedUrls[ incomingImage.url ] )
	);

	const isInitialLoad = $derived<boolean>(
		Boolean( !settledImage && incomingImage )
	);

	const canInteractWithImage = $derived<boolean>(
		Boolean( currentImage && !isIncomingLoading && !isIncomingFailed )
	);

	const clampPercent = ( value: number ): number =>
		Math.min( 100, Math.max( 0, value ) );

	const updateZoomOrigin = ( event: PointerEvent ): void => {
		const container = event.currentTarget as HTMLElement | null;
		if ( !container ) {
			return;
		}

		const rect: DOMRect = container.getBoundingClientRect();
		if ( rect.width <= 0 || rect.height <= 0 ) {
			return;
		}

		zoomOriginX = clampPercent( ( ( event.clientX - rect.left ) / rect.width ) * 100 );
		zoomOriginY = clampPercent( ( ( event.clientY - rect.top ) / rect.height ) * 100 );
	};

	const handlePointerEnter = ( event: PointerEvent ): void => {
		if ( event.pointerType !== 'mouse' || !canInteractWithImage ) {
			return;
		}

		updateZoomOrigin( event );
		isHoverZooming = true;
	};

	const handlePointerMove = ( event: PointerEvent ): void => {
		if ( event.pointerType !== 'mouse' || !canInteractWithImage ) {
			return;
		}

		updateZoomOrigin( event );
		if ( !isHoverZooming ) {
			isHoverZooming = true;
		}
	};

	const handlePointerLeave = (): void => {
		isHoverZooming = false;
	};

	const openLightbox = (): void => {
		if ( !currentImage || isIncomingFailed ) {
			return;
		}

		isHoverZooming = false;
		isLightboxOpen = true;
	};

	const handleMainKeydown = ( event: KeyboardEvent ): void => {
		if ( event.key === 'Enter' || event.key === ' ' ) {
			event.preventDefault();
			openLightbox();
		}
	};

	$effect( () => {
		if ( !canInteractWithImage || isLightboxOpen ) {
			isHoverZooming = false;
		}
	});

	const renderLayers = $derived.by<GalleryLayer[]>( (): GalleryLayer[] => {
		const layers: GalleryLayer[] = [];

		if ( settledImage ) {
			layers.push({
				image      : settledImage,
				isIncoming : false,
			});
		}

		if ( incomingImage && incomingImage.url !== settledImage?.url && !isIncomingFailed ) {
			layers.push({
				image      : incomingImage,
				isIncoming : true,
			});
		}

		return layers;
	});

	// Clear settled image only when gallery becomes empty
	$effect( () => {
		if ( !currentImage ) {
			settledImage    = undefined;
			incomingVisible = false;
		}
	});

	// Trigger smooth crossfade once incoming image is loaded and promote it without flicker
	$effect( () => {
		const target: VariantImageResponse | undefined = incomingImage;
		const isReady: boolean                         = target ? Boolean( loadedUrls[ target.url ] ) : false;

		if ( !target || !isReady ) {
			incomingVisible = false;
			return;
		}

		incomingVisible = false;

		let rafId1: number = 0;
		let rafId2: number = 0;
		let timeoutId: ReturnType<typeof setTimeout> | undefined;

		rafId1 = requestAnimationFrame( () => {
			rafId2 = requestAnimationFrame( () => {
				incomingVisible = true;
			});
		});

		timeoutId = setTimeout( () => {
			settledImage    = target;
			incomingVisible = false;
		}, 520 );

		return (): void => {
			cancelAnimationFrame( rafId1 );
			cancelAnimationFrame( rafId2 );

			if ( timeoutId !== undefined ) {
				clearTimeout( timeoutId );
			}
		};
	});
</script>

<div class="flex flex-col-reverse sm:flex-row gap-4 w-full { className }">
	<!-- Thumbnails list -->
	{#if ( sortedImages.length > 1 )}
		<div
			class="flex sm:flex-col gap-3 overflow-x-auto no-scrollbar sm:overflow-x-hidden sm:overflow-y-auto max-h-135 p-1.5 shrink-0"
			style="scrollbar-width: none !important; scrollbar-color: transparent transparent !important; -ms-overflow-style: none !important;"
		>
			{#each sortedImages as img, idx ( img.id )}
				{@const isThumbLoaded = Boolean( loadedUrls[ img.url ] )}
				{@const isThumbFailed = Boolean( failedUrls[ img.url ] )}
				<button
					type="button"
					onclick={ () => ( activeIndex = idx ) }
					aria-label="Ver imagen { idx + 1 } de { productName }"
					aria-current={ activeIndex === idx ? 'true' : undefined }
					class="glow-interactive relative w-18 h-22 sm:w-20 sm:h-26 rounded-2xl overflow-hidden border-2 bg-elevated cursor-pointer shrink-0 { activeIndex === idx ? 'border-rose-500 ring-2 ring-rose-500/25 shadow-[0_0_16px_rgba(244,114,182,0.3)] scale-102' : 'border-border opacity-75 hover:opacity-100 hover:border-rose-400/60' }"
				>
					{#if ( !isThumbLoaded && !isThumbFailed )}
						<div
							aria-hidden="true"
							class="glow-image-shimmer pointer-events-none absolute inset-0 flex items-center justify-center bg-elevated"
						>
							<span class="w-5 h-5 rounded-full border-2 border-rose-400/25 border-t-rose-500 border-r-gold-400 animate-spin"></span>
						</div>
					{/if}

					{#if ( isThumbFailed )}
						<div class="absolute inset-0 flex items-center justify-center bg-elevated text-muted-text">
							<ImageOff class="w-4 h-4" />
						</div>
					{:else}
						<img
							src={ img.url }
							alt={ img.altText || `${ productName } miniatura ${ idx + 1 }` }
							width="80"
							height="104"
							loading="lazy"
							decoding="async"
							use:trackImageLoad={{
								url     : img.url,
								onReady : markImageReady,
								onFail  : markImageFailed,
							}}
							class="w-full h-full object-cover object-center transition-[opacity,transform] duration-300 ease-out { isThumbLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105' }"
						/>
					{/if}
				</button>
			{/each}
		</div>
	{/if}

	<!-- Main Image View -->
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		role={ currentImage && !isIncomingFailed ? 'button' : undefined }
		tabindex={ currentImage && !isIncomingFailed ? 0 : undefined }
		aria-label={ currentImage && !isIncomingFailed ? `Ampliar imagen de ${ productName }` : undefined }
		onpointerenter={ handlePointerEnter }
		onpointermove={ handlePointerMove }
		onpointerleave={ handlePointerLeave }
		onclick={ openLightbox }
		onkeydown={ handleMainKeydown }
		class="glow-card flex-1 relative aspect-3/4 rounded-3xl overflow-hidden bg-elevated border border-border/80 shadow-lg { canInteractWithImage ? 'cursor-zoom-in' : '' }"
	>
		{#if ( !currentImage )}
			<div class="w-full h-full flex items-center justify-center text-muted-text text-sm">
				Sin imagen disponible
			</div>
		{:else}
			<!-- Dedicated hover zoom wrapper (isolated from inner 500ms crossfade layers) -->
			<div
				class="absolute inset-0 transition-transform duration-200 ease-out will-change-transform"
				style="transform-origin: { zoomOriginX }% { zoomOriginY }%; transform: scale( { isHoverZooming ? 2 : 1 } );"
			>
				<!-- Keyed layers: retains the incoming DOM node on promotion to prevent flicker -->
				{#each renderLayers as layer ( layer.image.url )}
					{@const isLayerVisible = !layer.isIncoming || incomingVisible}
					<img
						src={ layer.image.url }
						alt={ layer.image.altText || productName }
						width="900"
						height="1200"
						loading="lazy"
						decoding="async"
						use:trackImageLoad={{
							url     : layer.image.url,
							onReady : markImageReady,
							onFail  : markImageFailed,
						}}
						class="absolute inset-0 w-full h-full object-cover object-center transition-[opacity,transform] duration-500 ease-out { isLayerVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.03]' }"
					/>
				{/each}
			</div>

			<!-- Subtle Zoom / Tap-to-expand hint pill -->
			{#if ( canInteractWithImage )}
				<div
					aria-hidden="true"
					class="pointer-events-none absolute bottom-3 right-3 z-10 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white text-[11px] font-medium shadow-md transition-opacity duration-200 { isHoverZooming ? 'opacity-0' : 'opacity-90' }"
				>
					<span class="hidden sm:inline-flex items-center gap-1.5">
						<ZoomIn class="w-3.5 h-3.5 text-gold-400" />
						<span>Zoom</span>
					</span>
					<span class="inline-flex sm:hidden items-center gap-1.5">
						<Expand class="w-3.5 h-3.5 text-gold-400" />
						<span>Toca para ampliar</span>
					</span>
				</div>
			{/if}

			<!-- Glow Shimmer + Spinner loader overlay -->
			<div
				role="status"
				aria-live="polite"
				aria-hidden={ !isIncomingLoading }
				class="pointer-events-none absolute inset-0 z-20 flex items-center justify-center transition-opacity duration-300 ease-out { isIncomingLoading ? 'opacity-100' : 'opacity-0' } { isInitialLoad ? 'bg-elevated/90' : 'bg-base/25 dark:bg-base/35 backdrop-blur-[2px]' }"
			>
				<div aria-hidden="true" class="glow-image-shimmer absolute inset-0"></div>

				<div class="relative z-10 flex flex-col items-center gap-3">
					<div class="relative flex items-center justify-center { isInitialLoad ? 'w-16 h-16' : 'w-13 h-13' }">
						<span
							aria-hidden="true"
							class="absolute inset-0 rounded-full bg-rose-400/25 blur-lg animate-pulse"
						></span>
						<span
							aria-hidden="true"
							class="absolute inset-0 rounded-full border-2 border-rose-400/20 border-t-rose-500 border-r-gold-400 animate-spin"
						></span>
						<span
							aria-hidden="true"
							class="relative flex items-center justify-center rounded-full bg-base/80 border border-rose-400/30 shadow-[0_0_16px_rgba(244,114,182,0.28)] { isInitialLoad ? 'w-10 h-10' : 'w-8 h-8' }"
						>
							<Sparkles class="text-rose-500 glow-sparkle { isInitialLoad ? 'w-5 h-5' : 'w-4 h-4' }" />
						</span>
					</div>

					{#if ( isInitialLoad )}
						<span class="text-xs font-medium tracking-wide text-secondary">
							Cargando imagen...
						</span>
					{:else}
						<span class="sr-only">Cargando imagen...</span>
					{/if}
				</div>
			</div>

			<!-- Error fallback when no image could be displayed -->
			{#if ( isIncomingFailed && !settledImage )}
				<div class="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-elevated text-muted-text text-sm px-4 text-center">
					<ImageOff class="w-8 h-8 text-muted-text/70" />
					<span>No se pudo cargar la imagen</span>
				</div>
			{/if}
		{/if}
	</div>
</div>

<ImageLightbox
	isOpen={ isLightboxOpen }
	images={ sortedImages }
	{ activeIndex }
	{ productName }
	onClose={ () => ( isLightboxOpen = false ) }
	onSelect={ ( idx: number ) => ( activeIndex = idx ) }
/>