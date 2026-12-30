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
				staleTime            : 60_000,
				gcTime               : 5 * 60_000,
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
		<!-- Global Background Glow (GPU-friendly radial gradients) -->
		<div
			aria-hidden="true"
			class="fixed inset-0 pointer-events-none z-0"
			style="background: radial-gradient( circle 28rem at 50% 22%, rgba( 236, 72, 153, 0.14 ), transparent 70% ), radial-gradient( circle 24rem at 88% 34%, rgba( 245, 158, 11, 0.10 ), transparent 70% );"
		></div>

		<Header />

		<main class="relative z-10 flex-1">
			{@render children()}
		</main>

		<div class="relative z-10">
			<Footer />
		</div>
	</div>
</QueryClientProvider>
