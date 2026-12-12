<script lang="ts">
	import type { Snippet } from 'svelte';
	import { onDestroy } from 'svelte';
	import { fade, fly, type FlyParams } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';

	export type DrawerSide = 'left' | 'right' | 'top' | 'bottom';

	interface Props {
		isOpen         : boolean;
		onClose        : () => void;
		side?          : DrawerSide;
		panelClass?    : string;
		backdropClass? : string;
		ariaLabel?     : string;
		children       : Snippet;
	}

	interface PortalAction {
		destroy : () => void;
	}

	let {
		isOpen        = $bindable<boolean>( false ),
		onClose,
		side          = 'right',
		panelClass    = '',
		backdropClass = '',
		ariaLabel     = 'Panel lateral',
		children,
	}: Props = $props();

	const portal = ( node: HTMLElement ): PortalAction => {
		if ( typeof document !== 'undefined' ) {
			document.body.appendChild( node );
		}

		return {
			destroy : (): void => {
				if ( node.parentNode ) {
					node.parentNode.removeChild( node );
				}
			},
		};
	};

	const sidePositionClasses: Record<DrawerSide, string> = {
		left   : 'inset-y-0 left-0 border-r',
		right  : 'inset-y-0 right-0 border-l',
		top    : 'inset-x-0 top-0 border-b',
		bottom : 'inset-x-0 bottom-0 border-t',
	};

	const sideDefaultSizeClasses: Record<DrawerSide, string> = {
		left   : 'w-80 max-w-[85vw]',
		right  : 'w-88 max-w-[90vw]',
		top    : 'w-full max-h-[85vh]',
		bottom : 'w-full max-h-[85vh]',
	};

	const flyParams = $derived.by<FlyParams>( (): FlyParams => {
		switch ( side ) {
			case 'left':
				return { x: -340, duration: 280, opacity: 1, easing: cubicOut };
			case 'right':
				return { x: 340, duration: 280, opacity: 1, easing: cubicOut };
			case 'top':
				return { y: -320, duration: 280, opacity: 1, easing: cubicOut };
			case 'bottom':
				return { y: 320, duration: 280, opacity: 1, easing: cubicOut };
		}
	});

	const resolvedPanelSizeClass = $derived<string>(
		panelClass.trim().length > 0 ? panelClass : sideDefaultSizeClasses[ side ]
	);

	const handleKeydown = ( event: KeyboardEvent ): void => {
		if ( isOpen && event.key === 'Escape' ) {
			event.preventDefault();
			onClose();
		}
	};

	$effect( () => {
		if ( typeof document === 'undefined' ) return;

		if ( isOpen ) {
			const previousOverflow: string = document.body.style.overflow;
			document.body.style.overflow = 'hidden';

			return (): void => {
				document.body.style.overflow = previousOverflow;
			};
		}
	});

	onDestroy( (): void => {
		if ( typeof document !== 'undefined' ) {
			document.body.style.overflow = '';
		}
	});
</script>

<svelte:window onkeydown={ handleKeydown } />

{#if ( isOpen )}
	<div
		use:portal
		class="fixed inset-0 z-60"
		role="dialog"
		aria-modal="true"
		aria-label={ ariaLabel }
	>
		<!-- Backdrop -->
		<button
			type="button"
			transition:fade={{ duration: 220 }}
			class="fixed inset-0 bg-black/65 backdrop-blur-xs cursor-default { backdropClass }"
			onclick={ onClose }
			aria-label="Cerrar { ariaLabel.toLowerCase() }"
		></button>

		<!-- Drawer Panel -->
		<div
			transition:fly={ flyParams }
			class="glow-surface-panel fixed z-10 bg-subtle flex flex-col overflow-hidden { sidePositionClasses[ side ] } { resolvedPanelSizeClass }"
		>
			{@render children()}
		</div>
	</div>
{/if}
