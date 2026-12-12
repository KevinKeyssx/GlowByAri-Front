<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { onMount }      from 'svelte';

    import {
        QueryClient,
        QueryClientProvider
    }                   from '@tanstack/svelte-query';
	import { Toaster }  from 'svelte-5-french-toast';

    
	import {
		buildOrganizationSchema,
		buildWebSiteSchema,
		serializeJsonLd,
	}                           from '$lib/utils/seo';
    import Header               from '$lib/components/layout/Header.svelte';
	import Footer               from '$lib/components/layout/Footer.svelte';
	import { themeStore }       from '$lib/stores/theme.svelte';
	import { currencyStore }    from '$lib/stores/currency.svelte';


    interface Props {
		children : Snippet;
	}


    let { children }: Props = $props();


    const globalJsonLdTag: string = `<script type="application/ld+json">${ serializeJsonLd( [
		buildOrganizationSchema(),
		buildWebSiteSchema(),
	])}</` + 'script>';


    const queryClient = new QueryClient({
		defaultOptions : {
			queries : {
				refetchOnWindowFocus : false,
				retry                : 1,
			},
		},
	});


    onMount( () => {
		themeStore.init();
		currencyStore.init();
	});
</script>

<svelte:head>
	{@html globalJsonLdTag}
</svelte:head>

<QueryClientProvider client={ queryClient }>
	<Toaster
		position="bottom-right"
		toastOptions={{
			duration : 4000,
			style    : 'border-radius: 9999px; font-size: 13px; font-weight: 500; padding: 12px 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.12);',
		}}
	/>

	<div class="relative min-h-screen flex flex-col bg-base text-primary overflow-x-clip">
		<!-- Global Background Glow Blobs -->
		<div
			aria-hidden="true"
			class="fixed inset-0 pointer-events-none overflow-hidden z-0"
		>
			<div class="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-rose-500/15 rounded-full blur-3xl"></div>
			<div class="absolute top-1/3 right-10 w-80 h-80 bg-gold-400/10 rounded-full blur-3xl"></div>
		</div>

		<Header />

		<main class="relative z-10 flex-1">
			{@render children()}
		</main>

		<div class="relative z-10">
			<Footer />
		</div>
	</div>
</QueryClientProvider>
