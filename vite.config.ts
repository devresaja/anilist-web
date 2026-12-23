import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// SPA build for Cloudflare Pages: no SSR, no prerendered pages,
			// every route is served from the index.html fallback.
			adapter: adapter({
				fallback: 'index.html',
				strict: false
			})
		})
	]
});
