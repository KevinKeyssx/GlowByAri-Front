import path from 'node:path';
import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins : [
		tailwindcss(),
		sveltekit({
			adapter : adapter(),
		}),
	],
	resolve : {
		alias : {
			$lib : path.resolve( 'src/lib' ),
		},
	},
	ssr     : {
		noExternal : [ 'bits-ui' ],
	},
});
