<script lang="ts">
	interface Props {
		size?          : 'sm' | 'md' | 'lg';
		fullWidth?     : boolean;
		wordmarkClass? : string;
		class?         : string;
	}

	let {
		size          = 'md',
		fullWidth     = false,
		wordmarkClass = '',
		class         : className = '',
	}: Props = $props();

	const logoSizes: Record<'sm' | 'md' | 'lg', string> = {
		sm : 'w-8 h-8',
		md : 'w-11 h-11',
		lg : 'w-16 h-16 sm:w-20 sm:h-20',
	};

	const wordmarkSizes: Record<'sm' | 'md' | 'lg', string> = {
		sm : 'w-28',
		md : 'w-36',
		lg : 'w-56 sm:w-72',
	};

	const resolvedWordmarkClass = $derived<string>(
		wordmarkClass.trim().length > 0
			? wordmarkClass
			: ( fullWidth ? 'w-full' : wordmarkSizes[ size ] )
	);
</script>

<a
	href="/"
	class="inline-flex items-center gap-2.5 group select-none transition-transform duration-200 hover:scale-102 { className }"
>
	<img
		src="/logo.avif"
		alt="Logo de GlowByAri"
		width="44"
		height="44"
		class="{ logoSizes[ size ] } object-contain shrink-0 drop-shadow-[0_0_12px_rgba(244,114,182,0.35)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3"
	/>

	<div class="flex flex-col leading-none">
		<img
			src="/glowbyari.avif"
			alt=""
			aria-hidden="true"
			width="144"
			height="32"
			class="{ resolvedWordmarkClass } h-auto object-contain"
		/>

		<!-- {#if ( size !== 'sm' )}
			<span class="tracking-widest uppercase font-semibold text-gold-500 text-center { size === 'lg' ? 'text-[11px] mt-0.5' : 'text-[9px]' }">
				Boutique & Co.
			</span>
		{/if} -->
	</div>
</a>

