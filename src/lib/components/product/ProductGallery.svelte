<script lang="ts">
	import type { VariantImageResponse } from '$lib/types';

	interface Props {
		images       : VariantImageResponse[];
		colorFamily? : string | null;
		productName  : string;
		class?       : string;
	}

	let {
		images,
		colorFamily = null,
		productName,
		class : className = '',
	}: Props = $props();

	const sortedImages = $derived<VariantImageResponse[]>(
		[ ...( images || [] ) ].sort(
			( a: VariantImageResponse, b: VariantImageResponse ): number => a.position - b.position
		)
	);

	let activeIndex = $state<number>( 0 );

	// Reset index when color or image list changes
	$effect( () => {
		if ( colorFamily !== undefined || sortedImages.length >= 0 ) {
			activeIndex = 0;
		}
	});

	const currentImage = $derived<VariantImageResponse | undefined>(
		sortedImages[ activeIndex ] ?? sortedImages[ 0 ]
	);
</script>

<div class="flex flex-col-reverse sm:flex-row gap-4 w-full { className }">
	<!-- Thumbnails list -->
	{#if ( sortedImages.length > 1 )}
		<div
			class="flex sm:flex-col gap-3 overflow-x-auto no-scrollbar sm:overflow-x-hidden sm:overflow-y-auto max-h-135 p-1.5 shrink-0"
			style="scrollbar-width: none !important; scrollbar-color: transparent transparent !important; -ms-overflow-style: none !important;"
		>
			{#each sortedImages as img, idx ( img.id )}
				<button
					type="button"
					onclick={ () => ( activeIndex = idx ) }
					class="glow-interactive relative w-18 h-22 sm:w-20 sm:h-26 rounded-2xl overflow-hidden border-2 cursor-pointer shrink-0 { activeIndex === idx ? 'border-rose-500 ring-2 ring-rose-500/25 shadow-[0_0_16px_rgba(244,114,182,0.3)] scale-102' : 'border-border opacity-70 hover:opacity-100 hover:border-rose-400/60' }"
				>
					<img
						src={ img.url }
						alt={ img.altText || `${ productName } miniatura ${ idx + 1 }` }
						width="80"
						height="104"
						loading="lazy"
						decoding="async"
						class="w-full h-full object-cover object-center"
					/>
				</button>
			{/each}
		</div>
	{/if}

	<!-- Main Image View -->
	<div class="glow-card flex-1 relative aspect-3/4 rounded-3xl overflow-hidden bg-elevated border border-border/80 shadow-lg">
		{#if ( currentImage )}
			<img
				src={ currentImage.url }
				alt={ currentImage.altText || productName }
				width="900"
				height="1200"
				fetchpriority="high"
				decoding="async"
				class="w-full h-full object-cover object-center transition-all duration-300"
			/>
		{:else}
			<div class="w-full h-full flex items-center justify-center text-muted-text text-sm">
				Sin imagen disponible
			</div>
		{/if}
	</div>
</div>
