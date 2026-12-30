<script lang="ts">
	import { Sparkles, ArrowRight, ShieldCheck } from '@lucide/svelte';

	interface Props {
		class? : string;
	}

	let {
		class : className = '',
	}: Props = $props();
</script>

<section class="relative overflow-hidden pt-8 pb-16 lg:py-24 bg-linear-to-b from-subtle/60 via-transparent to-transparent { className }">
	<div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
		<div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
			<!-- Left Editorial Column -->
			<div class="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left">
				<!-- Pill Badge -->
				<div class="glow-interactive group inline-flex items-center gap-2 self-center lg:self-start px-4 py-1.5 rounded-full bg-rose-500/10 border border-rose-400/30 text-rose-500 text-xs font-semibold glow-rose">
					<span aria-hidden="true" class="glow-shimmer"></span>
					<Sparkles class="relative z-10 w-3.5 h-3.5 glow-sparkle" />
					<span class="relative z-10">Nueva Colección Otoño • Invierno 2026</span>
				</div>

				<!-- Main Headline -->
				<h1 class="font-display font-normal text-4xl sm:text-5xl lg:text-6xl text-primary leading-snug">
					Eleva tu estilo con la <span class="bg-linear-to-r from-rose-500 via-rose-600 to-gold-500 bg-clip-text text-transparent italic">esencia glow</span> de la moda
				</h1>

				<!-- Subheading -->
				<p class="text-secondary text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed">
					Prendas de autor, calzado de tendencia y accesorios diseñados para destacar. Encuentra las últimas colecciones urbanas, elegantes y contemporáneas con atención personalizada y pagos multi-moneda.
				</p>

				<!-- CTA Buttons -->
				<div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
					<a
						href="/catalogo"
						class="glow-interactive glow-pill-active group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-full border font-semibold text-sm"
					>
						<span aria-hidden="true" class="glow-shimmer"></span>
						<span class="relative z-10">Explorar Catálogo</span>
						<ArrowRight class="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
					</a>

					<a
						href="/catalogo?oferta=1"
						class="glow-interactive glow-pill-soft-hover w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-elevated text-primary border border-border font-semibold text-sm"
					>
						<span class="text-gold-500">✨</span>
						<span>Ver Ofertas Glow</span>
					</a>
				</div>

				<!-- Micro guarantees -->
				<div class="grid grid-cols-3 gap-4 pt-6 border-t border-border/60 max-w-lg mx-auto lg:mx-0">
					<div class="flex flex-col items-center lg:items-start">
						<span class="font-bold tabular-nums text-xl text-primary">+2.5K</span>

                        <span class="text-[11px] text-muted-text">Clientes felices</span>
					</div>

                    <div class="flex flex-col items-center lg:items-start">
						<span class="font-bold tabular-nums text-xl text-rose-500">100%</span>

                        <span class="text-[11px] text-muted-text">Calidad premium</span>
					</div>

                    <div class="flex flex-col items-center lg:items-start">
						<span class="font-bold text-xl text-gold-500">Exclusivo</span>

                        <span class="text-[11px] text-muted-text">Edición cuidada</span>
					</div>
				</div>
			</div>

			<!-- Right Visual Editorial Grid -->
			<div class="lg:col-span-5 relative">
				<div class="relative mx-auto max-w-md lg:max-w-none">
					<!-- Hero Image Collage -->
					<div class="grid grid-cols-2 gap-4">
						<div class="space-y-4">
							<div class="glow-card rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 aspect-3/4">
								<img
									src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=75"
									srcset="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=400&q=75 400w, https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=75 600w, https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=75 800w"
									sizes="( max-width: 640px ) 45vw, ( max-width: 1024px ) 28vw, 240px"
									alt="Modelo luciendo conjunto urbano de la colección GlowByAri"
									width="600"
									height="800"
									fetchpriority="high"
									decoding="async"
									class="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
								/>
							</div>

                            <div class="glow-card p-4 rounded-3xl bg-subtle border border-border/80 shadow-md">
								<div class="flex items-center gap-2 text-rose-500 font-bold text-xs uppercase tracking-wider mb-1">
									<ShieldCheck class="w-3.5 h-3.5" />
									<span>Atención Directa</span>
								</div>

                                <p class="text-[11px] text-secondary">
									Asesoría personalizada en cada pedido.
								</p>
							</div>
						</div>

						<div class="space-y-4 pt-8">
							<div class="glow-pill-active p-4 rounded-3xl text-white">
								<span class="text-xs uppercase tracking-wider font-semibold opacity-90">Destacado</span>
								<p class="font-bold text-lg mt-0.5 mb-1">Estilo Urbano</p>
								<p class="text-[11px] opacity-90">Prendas con caída perfecta y confección cuidada.</p>
							</div>

							<div class="glow-card rounded-3xl overflow-hidden shadow-2xl border-2 border-white/20 aspect-3/4">
								<img
									src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=75"
									srcset="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=400&q=75 400w, https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=600&q=75 600w, https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=75 800w"
									sizes="( max-width: 640px ) 45vw, ( max-width: 1024px ) 28vw, 240px"
									alt="Tendencias en moda femenina y calzado exclusivo de GlowByAri"
									width="600"
									height="800"
									fetchpriority="high"
									decoding="async"
									class="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</section>
