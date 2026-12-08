<script lang="ts">
	import { Sparkles, Mail, Lock, Eye, EyeOff, ArrowRight } from '@lucide/svelte';
	import toast from 'svelte-5-french-toast';

	import Logo     from '$lib/components/layout/Logo.svelte';
	import Checkbox from '$lib/components/ui/Checkbox.svelte';
	import SeoHead  from '$lib/components/seo/SeoHead.svelte';

	let email        = $state<string>( '' );
	let password     = $state<string>( '' );
	let rememberMe   = $state<boolean>( false );
	let showPassword = $state<boolean>( false );
	let isSubmitting = $state<boolean>( false );

	let emailError    = $state<string>( '' );
	let passwordError = $state<string>( '' );

	const validate = (): boolean => {
		let valid = true;
		emailError    = '';
		passwordError = '';

		if ( !email.trim() ) {
			emailError = 'El correo electrónico es requerido';
			valid = false;
		} else if ( !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test( email ) ) {
			emailError = 'Ingresa un correo electrónico válido';
			valid = false;
		}

		if ( !password ) {
			passwordError = 'La contraseña es requerida';
			valid = false;
		} else if ( password.length < 6 ) {
			passwordError = 'La contraseña debe tener al menos 6 caracteres';
			valid = false;
		}

		return valid;
	};

	const handleSubmit = async ( e: SubmitEvent ): Promise<void> => {
		e.preventDefault();
		if ( !validate() ) return;

		isSubmitting = true;

		// Simulated login delay
		setTimeout( () => {
			isSubmitting = false;
			toast.success(
				'¡Bienvenido de vuelta! Sesión iniciada con éxito.',
				{ icon: '✨' },
			);
		}, 1000 );
	};
</script>

<SeoHead
	title="Iniciar Sesión — GlowByAri"
	description="Inicia sesión en tu cuenta de GlowByAri para acceder a tus pedidos, listas de deseos y beneficios exclusivos del Club Glow."
	canonicalPath="/login"
	noindex={ true }
	nofollow={ true }
/>

<div class="min-h-[82vh] flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-gradient-to-b from-subtle via-base to-base">
	<!-- Background glow blobs -->
	<div class="absolute top-1/4 left-1/3 w-96 h-96 bg-rose-500/12 rounded-full blur-3xl pointer-events-none"></div>
	<div class="absolute bottom-1/4 right-1/3 w-80 h-80 bg-gold-400/12 rounded-full blur-3xl pointer-events-none"></div>

	<!-- Centered Logo & Animated Card -->
	<div class="w-full max-w-md relative z-10 flex flex-col gap-6">
		<div class="flex justify-center">
			<Logo size="lg" fullWidth={ false } />
		</div>

		<div class="login-animated-card relative p-0.5 overflow-hidden">
			<div class="login-animated-card-inner relative z-10 bg-subtle/95 backdrop-blur-xl p-8 sm:p-10 flex flex-col gap-6">
				<!-- Header inside card -->
				<div class="flex flex-col items-center text-center gap-2">
					<div class="glow-pill-active inline-flex items-center justify-center w-12 h-12 rounded-2xl border text-white mb-1">
						<span class="glow-sparkle inline-flex items-center justify-center text-amber-200">
							<Sparkles class="w-6 h-6" />
						</span>
					</div>

					<h1 class="font-display font-bold text-2xl sm:text-3xl text-gold-500 glow-gold-text tracking-tight">
						Bienvenido a tu Espacio Glow
					</h1>
					<p class="text-xs sm:text-sm text-secondary max-w-xs leading-relaxed">
						Ingresa tus credenciales para gestionar tus pedidos y acceder a promociones exclusivas.
					</p>
				</div>

				<!-- Form -->
				<form onsubmit={ handleSubmit } class="flex flex-col gap-4">
					<!-- Email Input -->
					<div class="flex flex-col gap-1.5">
						<label for="login-email" class="font-semibold text-secondary uppercase tracking-wider text-[11px]">
							Correo Electrónico
						</label>

						<div class="relative flex items-center">
							<div class="absolute left-3.5 text-muted-text pointer-events-none z-10">
								<Mail class="w-4 h-4 text-rose-500" />
							</div>

							<input
								id="login-email"
								type="email"
								bind:value={ email }
								placeholder="ejemplo@correo.com"
								class="glow-field w-full h-10.5 pl-10 pr-4 rounded-2xl text-xs sm:text-sm bg-elevated border border-border text-primary placeholder:text-muted-text { emailError ? 'glow-field-error' : '' }"
							/>
						</div>

						{#if ( emailError )}
							<span class="text-[11px] text-rose-500 pl-3 font-medium">
								{ emailError }
							</span>
						{/if}
					</div>

					<!-- Password Input -->
					<div class="flex flex-col gap-1.5">
						<div class="flex items-center justify-between">
							<label for="login-password" class="font-semibold text-secondary uppercase tracking-wider text-[11px]">
								Contraseña
							</label>
							<a
								href="/login"
								onclick={ ( e: MouseEvent ) => { e.preventDefault(); toast( 'Funcionalidad de recuperación próximamente' ); } }
								class="text-[11px] text-rose-500 hover:text-rose-400 font-medium hover:underline transition-colors"
							>
								¿Olvidaste tu contraseña?
							</a>
						</div>

						<div class="relative flex items-center">
							<div class="absolute left-3.5 text-muted-text pointer-events-none z-10">
								<Lock class="w-4 h-4 text-rose-500" />
							</div>

							<input
								id="login-password"
								type={ showPassword ? 'text' : 'password' }
								bind:value={ password }
								placeholder="••••••••"
								class="glow-field w-full h-10.5 pl-10 pr-10 rounded-2xl text-xs sm:text-sm bg-elevated border border-border text-primary placeholder:text-muted-text { passwordError ? 'glow-field-error' : '' }"
							/>

							<button
								type="button"
								onclick={ () => ( showPassword = !showPassword ) }
								aria-label={ showPassword ? 'Ocultar contraseña' : 'Ver contraseña' }
								class="absolute right-3.5 text-muted-text hover:text-primary transition-colors cursor-pointer z-10"
							>
								{#if ( showPassword )}
									<EyeOff class="w-4 h-4" />
								{:else}
									<Eye class="w-4 h-4" />
								{/if}
							</button>
						</div>

						{#if ( passwordError )}
							<span class="text-[11px] text-rose-500 pl-3 font-medium">
								{ passwordError }
							</span>
						{/if}
					</div>

					<!-- Remember me checkbox -->
					<div class="flex items-center justify-between py-1">
						<Checkbox
							bind:checked={ rememberMe }
							label="Recordar mi sesión"
						/>
					</div>

					<!-- Submit Button -->
					<button
						type="submit"
						disabled={ isSubmitting }
						class="glow-interactive glow-pill-active group w-full py-3.5 px-6 rounded-full border text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer mt-2 disabled:opacity-60 disabled:cursor-not-allowed"
					>
						<span aria-hidden="true" class="glow-shimmer"></span>
						{#if ( isSubmitting )}
							<span class="relative z-10 w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
							<span class="relative z-10">Validando...</span>
						{:else}
							<span class="relative z-10">Iniciar Sesión</span>
							<ArrowRight class="relative z-10 w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5" />
						{/if}
					</button>
				</form>

				<!-- Footer notes -->
				<div class="pt-4 border-t border-border/60 text-center flex flex-col gap-2">
					<p class="text-xs text-secondary">
						¿Aún no tienes una cuenta?
						<button
							type="button"
							onclick={ () => toast( 'Registro habilitado con la integración backend NestJS' ) }
							class="text-rose-500 font-semibold hover:text-rose-400 hover:underline cursor-pointer ml-1 transition-colors"
						>
							Crear cuenta
						</button>
					</p>

					<div class="inline-flex items-center justify-center gap-1.5 text-[10px] text-muted-text">
						<Sparkles class="w-3 h-3 text-gold-500 glow-sparkle" />
						<span>Conexión cifrada de extremo a extremo</span>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	.login-animated-card {
		border-radius : var( --radius-3xl );
		box-shadow    : 0 24px 52px -12px rgba( 24, 24, 27, 0.16 ), 0 0 32px rgba( 244, 114, 182, 0.22 ), 0 0 22px rgba( 212, 175, 55, 0.16 );
	}

	.login-animated-card-inner {
		border-radius : calc( var( --radius-3xl ) - 2px );
	}

	:global( .dark ) .login-animated-card {
		box-shadow : 0 24px 58px -12px rgba( 0, 0, 0, 0.72 ), 0 0 38px rgba( 244, 114, 182, 0.26 ), 0 0 24px rgba( 245, 158, 11, 0.18 );
	}

	.login-animated-card::before {
		content        : "";
		pointer-events : none;
		position       : absolute;
		top            : 50%;
		left           : 50%;
		width          : 220%;
		aspect-ratio   : 1 / 1;
		transform      : translate( -50%, -50% );
		background     : conic-gradient( from 0deg, #DB2777 0deg, #F472B6 75deg, #FDE68A 145deg, #D4AF37 195deg, #F472B6 280deg, #DB2777 360deg );
		animation      : loginBorderSpin 6s linear infinite;
	}

	@keyframes loginBorderSpin {
		0% {
			transform : translate( -50%, -50% ) rotate( 0deg );
		}
		100% {
			transform : translate( -50%, -50% ) rotate( 360deg );
		}
	}

	@media ( prefers-reduced-motion: reduce ) {
		.login-animated-card::before {
			animation : none;
		}
	}
</style>

