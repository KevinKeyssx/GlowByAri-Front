<script lang="ts">
	import { page } from '$app/state';
	import { Search, Menu, Sparkles, Heart } from '@lucide/svelte';

	import { mainNavLinks }   from '$lib/config/navigation';
	import { seoConfig }      from '$lib/config/seo';
	import { favoritesStore } from '$lib/stores/favorites.svelte';
	import Logo               from './Logo.svelte';
	import ThemeToggle        from './ThemeToggle.svelte';
	import CurrencySelector   from './CurrencySelector.svelte';
	import MobileMenu         from './MobileMenu.svelte';


    let isMobileMenuOpen = $state<boolean>( false );


    const isLinkActive = ( href: string ): boolean => {
		if ( href === '/' ) {
			return page.url.pathname === '/';
		}

        return page.url.pathname.startsWith( href );
	};
</script>

<header class="sticky top-0 z-40 w-full bg-base/80 backdrop-blur-md border-b border-border/80 transition-colors">
	<!-- Top announcement bar -->
	<div class="bg-linear-to-r from-rose-600 via-rose-500 to-gold-500 text-white text-[11px] font-medium py-1.5 px-4 text-center tracking-wide flex items-center justify-center gap-1.5 shadow-xs">
		<span class="glow-sparkle inline-flex items-center justify-center text-amber-200">
			<Sparkles class="w-3 h-3" />
		</span>

		<span>Atención personalizada vía WhatsApp | { seoConfig.location.shippingLabel } | { seoConfig.legalName }</span>
	</div>

	<!-- Main navigation bar -->
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
		<!-- Left: Logo -->
		<div class="flex items-center gap-6 lg:gap-8">
			<Logo size="md" />

			<!-- Desktop Navigation -->
			<nav aria-label="Navegación principal" class="hidden md:flex items-center gap-1.5">
				{#each mainNavLinks as link ( link.href )}
					{@const isActive = isLinkActive( link.href )}

                    <a
						href={ link.href }
						aria-current={ isActive ? 'page' : undefined }
						class="glow-interactive group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border select-none { isActive ? 'glow-pill-active text-white' : 'glow-pill-soft-hover border-transparent text-gold-600 dark:text-gold-500 hover:text-rose-500 dark:hover:text-rose-400' }"
					>
						<span aria-hidden="true" class="glow-shimmer"></span>

                        <span class="relative z-10">{ link.label }</span>

                        {#if ( isActive )}
							<span aria-hidden="true" class="glow-dot-active relative z-10 w-1.5 h-1.5 rounded-full bg-amber-200"></span>
						{:else}
							<span aria-hidden="true" class="glow-dot-hover relative z-10 w-1.5 h-1.5 rounded-full bg-rose-400/80"></span>
						{/if}
					</a>
				{/each}
			</nav>
		</div>

		<!-- Right: Actions & Tools -->
		<div class="flex items-center gap-2 sm:gap-2.5">
			<!-- Quick search bar button -->
			<a
				href    = "/catalogo"
				class   = "glow-interactive glow-pill-soft-hover group hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-subtle border border-border text-xs text-muted-text hover:text-primary"
				title   = "Buscar productos..."
			>
				<span aria-hidden="true" class="glow-shimmer"></span>

                <Search class="relative z-10 w-3.5 h-3.5 text-rose-500" />

                <span class="relative z-10 pr-2">Buscar catálogo...</span>

                <kbd class="relative z-10 text-[10px] px-1.5 py-0.5 rounded-md bg-elevated border border-border/80 font-mono">⌘K</kbd>
			</a>

			<CurrencySelector class="hidden sm:block" />

			<!-- Favorites button with live counter badge -->
			<a
				href        = "/favoritos"
				class       = "glow-interactive glow-pill-soft-hover group relative w-9 h-9 rounded-2xl bg-subtle border border-border text-secondary hover:text-rose-500 cursor-pointer flex items-center justify-center"
				title       = "Mis favoritos"
				aria-label  = "Ver favoritos"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>

                <span class="glow-icon-box relative z-10 inline-flex items-center justify-center">
					<Heart class="w-4 h-4 { favoritesStore.count > 0 ? 'text-rose-500 fill-rose-500' : '' }" />
				</span>

				{#if ( favoritesStore.count > 0 )}
					<span class="glow-pill-active absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full text-white text-[10px] font-bold font-mono flex items-center justify-center">
						{ favoritesStore.count }
					</span>
				{/if}
			</a>

			<ThemeToggle />

			<!-- Mobile menu toggle -->
			<button
				type        = "button"
				onclick     = { () => ( isMobileMenuOpen = true ) }
				class       = "md:hidden glow-interactive glow-pill-soft-hover group relative w-9 h-9 rounded-2xl bg-subtle border border-border flex items-center justify-center text-gold-600 dark:text-gold-500 hover:text-rose-500 dark:hover:text-rose-400 cursor-pointer"
				aria-label  = "Abrir menú"
			>
				<span aria-hidden="true" class="glow-shimmer"></span>

                <span class="glow-icon-box relative z-10 inline-flex items-center justify-center">
					<Menu class="w-4 h-4" />
				</span>
			</button>
		</div>
	</div>
</header>

<MobileMenu
	isOpen  = { isMobileMenuOpen }
	onClose = { () => ( isMobileMenuOpen = false ) }
/>
