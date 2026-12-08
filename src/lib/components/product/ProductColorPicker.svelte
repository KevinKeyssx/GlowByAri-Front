<script lang="ts">
	import { Check } from '@lucide/svelte';

    import type { ColorGroup }  from '$lib/utils/colors';
	import { getContrastColor } from '$lib/utils/colors';
	import Tooltip              from '$lib/components/ui/Tooltip.svelte';


    interface Props {
		colorGroups : ColorGroup[];
		selected    : string;
		onSelect    : ( colorId: string ) => void;
		class?      : string;
	}


    let {
		colorGroups,
		selected,
		onSelect,
		class : className = '',
	}: Props = $props();


    const activeGroup = $derived<ColorGroup | undefined>(
		colorGroups.find( ( g: ColorGroup ): boolean => g.colorId === selected ) ?? colorGroups[ 0 ]
	);
</script>

<div class="flex flex-col gap-2.5 { className }">
	<div class="flex items-center justify-between text-xs">
		<span class="font-semibold text-secondary uppercase tracking-wider text-[11px]">
			Color seleccionado:
		</span>

        <span class="font-bold text-primary capitalize">
			{ activeGroup?.colorName ?? 'Único' }
		</span>
	</div>

	<div class="flex items-center flex-wrap gap-3 py-1">
		{#each colorGroups as group ( group.colorId )}
			{@const isSelected = selected === group.colorId}
			{@const contrast = getContrastColor( group.colorHex )}
			<Tooltip text={ group.colorName }>
				<button
					type="button"
					onclick={ () => onSelect( group.colorId ) }
					aria-label="Color { group.colorName }"
					class="glow-interactive relative w-9 h-9 rounded-full border border-border flex items-center justify-center cursor-pointer { isSelected ? 'ring-3 ring-rose-500 ring-offset-2 scale-108 shadow-[0_0_14px_rgba(244,114,182,0.55)]' : 'hover:scale-105 hover:ring-2 hover:ring-rose-400/50 hover:ring-offset-1' }"
					style="background-color: { group.colorHex };"
				>
					{#if ( isSelected )}
						<Check
							class="w-4 h-4 stroke-3"
							style="color: { contrast };"
						/>
					{/if}
				</button>
			</Tooltip>
		{/each}
	</div>
</div>
