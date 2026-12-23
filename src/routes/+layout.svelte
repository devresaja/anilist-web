<script lang="ts">
	import '@fontsource/sora/400.css';
	import '@fontsource/sora/600.css';
	import '@fontsource/sora/700.css';
	import '@fontsource/nunito-sans/400.css';
	import '@fontsource/nunito-sans/600.css';
	import '@fontsource/nunito-sans/700.css';
	import '@fontsource/nunito-sans/800.css';
	import '../app.css';
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { getLocale, t } from '../lib/i18n.svelte';
	import Topbar from '../lib/components/Topbar.svelte';
	import MobileHeader from '../lib/components/MobileHeader.svelte';
	import BottomNav from '../lib/components/BottomNav.svelte';
	import SiteFooter from '../lib/components/SiteFooter.svelte';
	import TrailerDialog from '../lib/components/TrailerDialog.svelte';

	let { children }: { children: Snippet } = $props();

	// Detail memakai bar kembali + bagikan sendiri di ponsel.
	let isDetail = $derived(page.url.pathname.startsWith('/anime/'));

	$effect(() => {
		document.documentElement.lang = getLocale();
		const description = document.querySelector('meta[name="description"]');
		if (description) description.setAttribute('content', t('meta.description'));
	});
</script>

<Topbar />
<div class="topbar-spacer"></div>
{#if !isDetail}
	<MobileHeader />
{/if}

<main>
	{@render children()}
</main>

<SiteFooter />

{#if !isDetail}
	<BottomNav />
{/if}
<TrailerDialog />

<style>
	.topbar-spacer {
		height: 88px;
	}
	@media (max-width: 1023px) {
		.topbar-spacer {
			display: none;
		}
	}
</style>
