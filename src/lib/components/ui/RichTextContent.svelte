<script lang="ts">
	import { sanitizeRichHtml } from '$lib/utils/rich-text';

	interface Props {
		html   : string | null | undefined;
		class? : string;
	}

	let {
		html,
		class : className = '',
	}: Props = $props();

	const safeHtml = $derived<string>( sanitizeRichHtml( html ) );
</script>

{#if ( safeHtml )}
	<div class="glow-rich-content text-sm text-secondary leading-relaxed { className }">
		{@html safeHtml}
	</div>
{/if}

<style>
	.glow-rich-content :global( p ) {
		margin-bottom : 0.65rem;
	}

	.glow-rich-content :global( p:last-child ),
	.glow-rich-content :global( ul:last-child ),
	.glow-rich-content :global( ol:last-child ),
	.glow-rich-content :global( table:last-child ),
	.glow-rich-content :global( blockquote:last-child ) {
		margin-bottom : 0;
	}

	.glow-rich-content :global( strong ),
	.glow-rich-content :global( b ) {
		color       : var( --fg-primary );
		font-weight : 600;
	}

	.glow-rich-content :global( em ),
	.glow-rich-content :global( i ) {
		font-style : italic;
	}

	.glow-rich-content :global( h2 ),
	.glow-rich-content :global( h3 ),
	.glow-rich-content :global( h4 ) {
		color         : var( --fg-primary );
		font-weight   : 700;
		margin-top    : 0.9rem;
		margin-bottom : 0.45rem;
		line-height   : 1.35;
	}

	.glow-rich-content :global( h2 ) {
		font-size : 1.05rem;
	}

	.glow-rich-content :global( h3 ) {
		font-size : 0.95rem;
	}

	.glow-rich-content :global( a ) {
		color                 : #EC4899;
		text-decoration       : underline;
		text-underline-offset : 3px;
		font-weight           : 500;
		transition            : color 0.2s ease;
	}

	:global( .dark ) .glow-rich-content :global( a ) {
		color : #F472B6;
	}

	.glow-rich-content :global( a:hover ) {
		color : #D4AF37;
	}

	:global( .dark ) .glow-rich-content :global( a:hover ) {
		color : #F59E0B;
	}

	.glow-rich-content :global( ul ) {
		list-style-type : disc;
		padding-left    : 1.35rem;
		margin-bottom   : 0.7rem;
	}

	.glow-rich-content :global( ol ) {
		list-style-type : decimal;
		padding-left    : 1.35rem;
		margin-bottom   : 0.7rem;
	}

	.glow-rich-content :global( li ) {
		margin-bottom : 0.25rem;
	}

	.glow-rich-content :global( ul li::marker ) {
		color : #EC4899;
	}

	:global( .dark ) .glow-rich-content :global( ul li::marker ) {
		color : #F472B6;
	}

	.glow-rich-content :global( ol li::marker ) {
		color       : #D4AF37;
		font-weight : 600;
	}

	:global( .dark ) .glow-rich-content :global( ol li::marker ) {
		color : #F59E0B;
	}

	.glow-rich-content :global( blockquote ) {
		border-left   : 3px solid #EC4899;
		background    : rgba( 244, 114, 182, 0.08 );
		padding       : 0.6rem 0.9rem;
		margin-bottom : 0.75rem;
		border-radius : 0 0.75rem 0.75rem 0;
		font-style    : italic;
	}

	.glow-rich-content :global( table ) {
		display         : block;
		overflow-x      : auto;
		max-width       : 100%;
		border-collapse : separate;
		border-spacing  : 0;
		margin          : 0.8rem 0;
		border-radius   : 0.875rem;
		border          : 1px solid rgba( 236, 72, 153, 0.28 );
		background      : var( --bg-subtle );
	}

	:global( .dark ) .glow-rich-content :global( table ) {
		border-color : rgba( 244, 114, 182, 0.32 );
	}

	.glow-rich-content :global( thead ) {
		background : linear-gradient( 135deg, rgba( 236, 72, 153, 0.14 ) 0%, rgba( 212, 175, 55, 0.12 ) 100% );
	}

	.glow-rich-content :global( th ) {
		color         : var( --fg-primary );
		font-weight   : 700;
		font-size     : 0.75rem;
		text-align    : left;
		padding       : 0.55rem 0.8rem;
		border-bottom : 1px solid rgba( 236, 72, 153, 0.25 );
		white-space   : nowrap;
	}

	.glow-rich-content :global( td ) {
		padding       : 0.5rem 0.8rem;
		font-size     : 0.8rem;
		border-bottom : 1px solid var( --border-default );
		white-space   : nowrap;
	}

	.glow-rich-content :global( th + th ),
	.glow-rich-content :global( td + td ) {
		border-left : 1px solid var( --border-default );
	}

	.glow-rich-content :global( tbody tr:last-child td ) {
		border-bottom : none;
	}

	.glow-rich-content :global( tbody tr:nth-child( even ) ) {
		background : rgba( 244, 114, 182, 0.035 );
	}

	.glow-rich-content :global( tbody tr:hover ) {
		background : rgba( 212, 175, 55, 0.07 );
	}

	.glow-rich-content :global( hr ) {
		border     : none;
		border-top : 1px solid var( --border-default );
		margin     : 0.9rem 0;
	}
</style>
