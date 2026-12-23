<script lang="ts">
	import { getLocale, t, toggleLocale } from '../i18n.svelte';
	import BrandLogo from './BrandLogo.svelte';

	let {
		back = null,
		title = null,
		share = false
	}: {
		back?: string | null;
		title?: string | null;
		share?: boolean;
	} = $props();

	async function sharePage() {
		const url = window.location.href;
		if (navigator.share) {
			try {
				await navigator.share({ title: document.title, url });
				return;
			} catch {
			}
		}
		try {
			await navigator.clipboard.writeText(url);
		} catch {
		}
	}
</script>

<header class="mobile-header" class:detail={Boolean(back)}>
	{#if back}
		<a class="icon-btn" href={back} aria-label={t('header.back')}>
			<svg width="10" height="16" viewBox="0 0 10 16" aria-hidden="true">
				<path d="M8.5 1.5L2 8l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</a>
		<span class="bar-title">{title ?? t('header.detail')}</span>
		{#if share}
			<button class="icon-btn" type="button" onclick={sharePage} aria-label={t('header.share')}>
				<svg width="14" height="18" viewBox="0 0 14 18" aria-hidden="true">
					<path d="M7 12V1m0 0L3 5m4-4l4 4M1 10v6h12v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
				</svg>
			</button>
		{/if}
	{:else}
		<a class="brand" href="/" aria-label={t('brand.home')}>
			<span class="logo"><BrandLogo size={32} /></span>
			<span class="wordmark">AniList</span>
		</a>
		<div class="actions">
			<button class="icon-btn locale" type="button" onclick={toggleLocale} aria-label={t('lang.switch')}>
				{getLocale().toUpperCase()}
			</button>
			<a class="icon-btn" href="/cari" aria-label={t('header.search')}>
				<svg width="16" height="16" viewBox="0 0 17 17" aria-hidden="true">
					<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
					<path d="M11 11l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
				</svg>
			</a>
			<a class="icon-btn" href="/jadwal" aria-label={t('header.schedule')}>
				<svg width="17" height="16" viewBox="0 0 17 16" aria-hidden="true">
					<rect x="1" y="2" width="15" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="2" />
					<path d="M1 6h15" stroke="currentColor" stroke-width="2" />
				</svg>
			</a>
		</div>
	{/if}
</header>
<div class="mobile-header-spacer" class:detail={Boolean(back)}></div>

<style>
	.mobile-header,
	.mobile-header-spacer {
		display: none;
	}
	@media (max-width: 1023px) {
		.mobile-header {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			z-index: 35;
			display: flex;
			align-items: center;
			height: 88px;
			padding-inline: 20px;
			gap: 12px;
			background: var(--bg);
		}
		.mobile-header.detail {
			height: 72px;
		}
		.mobile-header-spacer {
			display: block;
			height: 88px;
		}
		.mobile-header-spacer.detail {
			height: 72px;
		}
		.brand {
			display: flex;
			align-items: center;
			gap: 8px;
			color: var(--ink);
			text-decoration: none;
		}
		.brand:hover {
			text-decoration: none;
		}
		.logo {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 32px;
			height: 32px;
			color: var(--primary);
		}
		.wordmark {
			font-family: var(--font-display);
			font-size: 17px;
			font-weight: 700;
		}
		.actions {
			display: flex;
			gap: 10px;
			margin-left: auto;
		}
		.icon-btn {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 36px;
			height: 36px;
			border: 1px solid var(--border);
			border-radius: 12px;
			background: var(--bg);
			color: var(--ink);
			text-decoration: none;
		}
		.bar-title {
			flex: 1;
			font-size: var(--t-body);
			font-weight: 700;
		}
		.icon-btn.locale {
			color: var(--muted);
			font-size: var(--t-caption);
			font-weight: 700;
			letter-spacing: 0.04em;
		}
	}
</style>
