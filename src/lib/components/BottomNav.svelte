<script lang="ts">
	import { page } from '$app/state';
	import { t } from '../i18n.svelte';
	import MobileTab from './MobileTab.svelte';

	let path = $derived(page.url.pathname);

	let tabs = $derived([
		{ href: '/', label: t('nav.home'), icon: 'home' as const },
		{ href: '/jelajahi', label: t('nav.explore'), icon: 'grid' as const },
		{ href: '/jadwal', label: t('nav.schedule'), icon: 'calendar' as const },
		{ href: '/cari', label: t('nav.search'), icon: 'search' as const }
	]);

	function isActive(href: string) {
		if (href === '/') return path === '/';
		if (href === '/cari') return path.startsWith('/cari') || path.startsWith('/anime');
		return path.startsWith(href);
	}
</script>

<nav class="bottom-nav" aria-label={t('nav.mobile')}>
	{#each tabs as tab (tab.href)}
		<MobileTab href={tab.href} label={tab.label} icon={tab.icon} active={isActive(tab.href)} />
	{/each}
</nav>

<style>
	.bottom-nav {
		display: none;
	}
	@media (max-width: 1023px) {
		.bottom-nav {
			position: fixed;
			left: 50%;
			bottom: calc(28px + env(safe-area-inset-bottom));
			z-index: 40;
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: calc(100% - 40px);
			max-width: 350px;
			height: 68px;
			padding: 6px 7px;
			border: 1px solid var(--border);
			border-radius: 24px;
			background: var(--nav-bg);
			transform: translateX(-50%);
			box-shadow: 0 12px 36px rgba(0, 0, 0, 0.4);
		}
	}
</style>
