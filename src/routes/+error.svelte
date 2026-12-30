<script lang="ts">
	import { page } from '$app/state';
	import { ArrowRight, Sparkles } from '@lucide/svelte';
	import SeoHead from '$lib/components/seo/SeoHead.svelte';

	const statusCode = $derived<number>( page.status || 404 );
	const isNotFound = $derived<boolean>( statusCode === 404 );
</script>

<SeoHead
	title="{ isNotFound ? 'Página no encontrada (404)' : `Error ${ statusCode }` } | GlowByAri"
	description="La página o producto que buscas no se encuentra disponible en GlowByAri."
	canonicalPath={ page.url.pathname }
	noindex={ true }
	nofollow={ true }
/>

<div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center flex flex-col items-center gap-6">
	<div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/10 border border-rose-400/25 text-rose-500 text-xs font-semibold">
		<Sparkles class="w-3.5 h-3.5 glow-sparkle" />
		<span>Error { statusCode }</span>
	</div>

	<h1 class="font-display font-normal leading-snug text-3xl sm:text-4xl text-primary">
		{ isNotFound ? 'Producto o página no encontrada' : 'Ocurrió un problema inesperado' }
	</h1>

	<p class="text-sm text-secondary max-w-md leading-relaxed">
		{ isNotFound
			? 'El producto o enlace que estás buscando ya no está disponible o cambió de dirección. Te invitamos a explorar nuestras colecciones actuales.'
			: ( page.error?.message || 'No pudimos cargar esta página en este momento. Intenta nuevamente en unos segundos.' ) }
	</p>

	<div class="flex flex-wrap items-center justify-center gap-3 pt-2">
		<a
			href="/catalogo"
			class="glow-interactive glow-pill-active group inline-flex items-center gap-2 px-6 py-3 rounded-full border font-semibold text-xs"
		>
			<span aria-hidden="true" class="glow-shimmer"></span>
			<span class="relative z-10">Explorar Catálogo</span>
			<ArrowRight class="relative z-10 w-4 h-4" />
		</a>

		<a
			href="/"
			class="glow-interactive glow-pill-soft-hover inline-flex items-center gap-2 px-6 py-3 rounded-full bg-elevated border border-border text-primary font-semibold text-xs"
		>
			<span>Volver al Inicio</span>
		</a>
	</div>
</div>
