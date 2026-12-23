<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { getLocale, t, toggleLocale } from '../i18n.svelte';
	import BrandLogo from './BrandLogo.svelte';

	let {
		placeholder = null
	}: {
		placeholder?: string | null;
	} = $props();

	let inputEl = $state<HTMLInputElement | null>(null);
	let query = $state(page.url.searchParams.get('q') ?? '');

	// Selaraskan input saat URL berubah.
	$effect(() => {
		query = page.url.searchParams.get('q') ?? '';
	});

	let nav = $derived([
		{ href: '/', label: t('nav.home') },
		{ href: '/jelajahi', label: t('nav.explore') },
		{ href: '/jadwal', label: t('nav.schedule') }
	]);

	let path = $derived(page.url.pathname);
	function isActive(href: string) {
		if (href === '/') return path === '/';
		return path.startsWith(href);
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		const value = query.trim();
		goto(value ? `/cari?q=${encodeURIComponent(value)}` : '/cari');
	}

	function onShortcut(event: KeyboardEvent) {
		if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
			event.preventDefault();
			inputEl?.focus();
			inputEl?.select();
		}
	}
</script>

<svelte:window onkeydown={onShortcut} />

<header class="topbar">
	<div class="inner">
		<a class="brand" href="/" aria-label={t('brand.home')}>
			<span class="logo"><BrandLogo size={40} /></span>
			<span class="wordmark">AniList</span>
		</a>

		<nav aria-label={t('nav.main')}>
			{#each nav as item (item.href)}
				<a class="nav-link" class:active={isActive(item.href)} href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}>
					{item.label}
				</a>
			{/each}
		</nav>

		<button class="locale" type="button" onclick={toggleLocale} aria-label={t('lang.switch')}>
			{getLocale().toUpperCase()}
		</button>

		<form class="search" role="search" onsubmit={submit}>
			<svg class="glass" width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
				<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
				<path d="M11 11l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
			</svg>
			<input
				bind:this={inputEl}
				bind:value={query}
				type="search"
				name="q"
				placeholder={placeholder ?? t('search.placeholder')}
				aria-label={t('search.aria')}
				autocomplete="off"
			/>
			<kbd>{t('search.shortcut')}</kbd>
		</form>
	</div>
	<div class="line"></div>
</header>

<style>
	.topbar {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 30;
		background: color-mix(in srgb, var(--bg) 94%, transparent);
		backdrop-filter: blur(12px);
	}
	.inner {
		display: flex;
		align-items: center;
		width: 100%;
		max-width: 1240px;
		height: 88px;
		margin-inline: auto;
		gap: 34px;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--ink);
		text-decoration: none;
		flex: 0 0 auto;
	}
	.brand:hover {
		text-decoration: none;
	}
	.logo {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 40px;
		height: 40px;
		color: var(--primary);
	}
	.wordmark {
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 700;
	}
	nav {
		display: flex;
		align-items: center;
		gap: 0;
		margin-left: 48px;
	}
	.locale {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 0 0 auto;
		width: 44px;
		height: 32px;
		border: 1px solid var(--border);
		border-radius: 10px;
		background: var(--surface);
		color: var(--muted);
		font-size: var(--t-caption);
		font-weight: 700;
		letter-spacing: 0.04em;
	}
	.locale:hover {
		background: var(--surface-alt);
		color: var(--ink);
	}
	.nav-link {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 88px;
		padding-inline: 18px;
		color: var(--muted);
		font-size: var(--t-body);
		font-weight: 600;
		text-decoration: none;
	}
	.nav-link:first-child {
		padding-left: 0;
	}
	.nav-link:hover {
		color: var(--ink);
		text-decoration: none;
	}
	.nav-link.active {
		color: var(--primary);
		font-weight: 800;
	}
	.nav-link.active::after {
		content: '';
		position: absolute;
		bottom: 16px;
		left: 0;
		width: 100%;
		height: 2px;
		border-radius: 1px;
		background: var(--primary);
	}
	.nav-link:first-child.active::after {
		width: calc(100% - 18px);
	}
	.search {
		display: flex;
		align-items: center;
		flex: 1 1 auto;
		min-width: 0;
		max-width: 640px;
		height: 44px;
		margin-left: auto;
		padding: 0 8px 0 16px;
		gap: 10px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface);
	}
	.search:focus-within {
		border-color: var(--primary);
	}
	.glass {
		flex: 0 0 auto;
		color: var(--dim);
	}
	input {
		flex: 1;
		min-width: 0;
		height: 100%;
		border: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-size: var(--t-body);
		outline: none;
	}
	input::placeholder {
		color: var(--dim);
	}
	kbd {
		flex: 0 0 auto;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 28px;
		padding-inline: 10px;
		border-radius: 8px;
		background: var(--surface-alt);
		color: var(--muted);
		font-family: var(--font-body);
		font-size: var(--t-caption);
		font-weight: 700;
	}
	.line {
		width: 100%;
		max-width: 1240px;
		height: 1px;
		margin-inline: auto;
		background: var(--border);
	}
	@media (max-width: 1279px) and (min-width: 1024px) {
		.inner,
		.line {
			width: auto;
			max-width: none;
			margin-inline: 32px;
		}
		.inner {
			gap: 20px;
		}
		nav {
			margin-left: 8px;
		}
		.nav-link {
			padding-inline: 14px;
		}
		.nav-link:first-child {
			padding-left: 0;
		}
		.nav-link:first-child.active::after {
			width: calc(100% - 14px);
		}
	}
	@media (max-width: 1023px) {
		.topbar {
			display: none;
		}
	}
</style>
