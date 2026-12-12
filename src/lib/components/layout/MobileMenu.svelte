<script lang="ts">
	import { page } from '$app/state';

    import { X, Sparkles, ChevronRight } from '@lucide/svelte';

    import { mainNavLinks } from '$lib/config/navigation';
	import Drawer           from '$lib/components/ui/Drawer.svelte';
	import SearchInput      from '$lib/components/ui/SearchInput.svelte';
	import Logo             from './Logo.svelte';
	import ThemeToggle      from './ThemeToggle.svelte';
	import CurrencySelector from './CurrencySelector.svelte';


    interface Props {
		isOpen  : boolean;
		onClose : () => void;
	}


    let {
		isOpen  = false,
		onClose,
	}: Props = $props();


    const isLinkActive = ( href: string ): boolean => {
		if ( href === '/' ) {
			return page.url.pathname === '/';
		}
		return page.url.pathname.startsWith( href );
	};
</script>

<Drawer
	{ isOpen }
	{ onClose }
	side="left"
	panelClass="w-80 max-w-[85vw]"
	ariaLabel="Menú de navegación"
>
	<div class="h-full p-6 flex flex-col justify-between overflow-y-auto">
		<div class="flex flex-col gap-5">
			<div class="flex items-center justify-between pb-4 border-b border-border/70">
				<Logo size="sm" />
				<button
					type="button"
					onclick={ onClose }
					class="glow-interactive glow-pill-soft-hover group relative w-8 h-8 rounded-xl bg-elevated border border-border flex items-center justify-center text-secondary hover:text-rose-500 cursor-pointer"
					aria-label="Cerrar menú"
				>
					<span aria-hidden="true" class="glow-shimmer"></span>
					<span class="glow-icon-box relative z-10 inline-flex items-center justify-center">
						<X class="w-4 h-4" />
					</span>
				</button>
			</div>

			<SearchInput
				variant="full"
				placeholder="Buscar prenda, marca..."
				onAfterSearch={ onClose }
			/>

			<nav aria-label="Navegación móvil" class="flex flex-col gap-1.5">
				{#each mainNavLinks as link ( link.href )}
					{@const isActive = isLinkActive( link.href )}
					<a
						href={ link.href }
						onclick={ onClose }
						aria-current={ isActive ? 'page' : undefined }
						class="glow-interactive group flex items-center justify-between px-4 py-2.5 rounded-2xl text-xs font-semibold border select-none { isActive ? 'glow-pill-active text-white' : 'glow-pill-hover border-transparent text-gold-600 dark:text-gold-500 hover:text-rose-500 dark:hover:text-rose-400' }"
					>
						<span aria-hidden="true" class="glow-shimmer"></span>
						<span class="relative z-10">{ link.label }</span>
						{#if ( isActive )}
							<span class="relative z-10 flex items-center gap-1.5">
								<span class="glow-dot-active w-1.5 h-1.5 rounded-full bg-amber-200"></span>
								<span class="glow-sparkle inline-flex items-center justify-center text-amber-200">
									<Sparkles class="w-3.5 h-3.5" />
								</span>
							</span>
						{:else}
							<ChevronRight class="relative z-10 w-4 h-4 text-muted-text group-hover:text-rose-500 transition-transform duration-300 group-hover:translate-x-0.5" />
						{/if}
					</a>
				{/each}
			</nav>
		</div>

		<div class="flex flex-col gap-4 pt-6 border-t border-border/70">
			<div class="flex items-center justify-between">
				<span class="text-xs text-muted-text font-medium">Preferencia</span>
				<div class="flex items-center gap-2">
					<CurrencySelector />
					<ThemeToggle />
				</div>
			</div>

			<!-- <a
				href="/login"
				onclick={ onClose }
				class="glow-interactive glow-pill-active group w-full flex items-center justify-center gap-2 py-3 px-4 rounded-full border text-white font-semibold text-sm"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>
				<User class="relative z-10 w-4 h-4" />
				<span class="relative z-10">Iniciar sesión</span>
			</a> -->

			<div class="flex items-center justify-center gap-1.5 text-[11px] text-muted-text text-center">
				<Sparkles class="w-3 h-3 text-gold-500" />
				<span>Moda, Calzado & Accesorios Exclusivos</span>
			</div>
		</div>
	</div>
</Drawer>

