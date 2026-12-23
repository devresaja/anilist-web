<script lang="ts">
	import { t } from '../i18n.svelte';
	import BrandLogo from './BrandLogo.svelte';
	import Button from './Button.svelte';

	let links = $derived([
		{ href: '/', label: t('nav.home') },
		{ href: '/jelajahi', label: t('nav.explore') },
		{ href: '/jadwal', label: t('nav.schedule') }
	]);
</script>

<footer class="site-footer">
	<div class="inner">
		<div class="brand-col">
			<a class="brand" href="/" aria-label={t('brand.home')}>
				<span class="logo"><BrandLogo size={20} /></span>
				<span class="wordmark">AniList</span>
			</a>
			<p class="tagline">{t('footer.tagline')}</p>
			<Button href="/cari" size="sm">{t('footer.cta')}</Button>
		</div>

		<nav class="cols" aria-label={t('footer.navAria')}>
			<div class="col">
				<h3>{t('footer.browse')}</h3>
				{#each links as link (link.href)}
					<a href={link.href}>{link.label}</a>
				{/each}
			</div>
			<div class="col">
				<h3>{t('footer.legal')}</h3>
				<a href="/privacy">{t('footer.privacy')}</a>
			</div>
		</nav>
	</div>

	<div class="base">
		<p class="source">{t('footer.source')}</p>
		<p class="rights">{t('footer.rights')}</p>
	</div>
</footer>

<style>
	.site-footer {
		width: min(1240px, calc(100% - 64px));
		margin: 0 auto;
		padding-bottom: 20px;
		color: var(--muted);
	}
	.inner {
		display: flex;
		justify-content: space-between;
		gap: 48px;
		padding-top: 36px;
		border-top: 1px solid var(--border);
	}
	.brand-col {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		max-width: 380px;
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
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
		border-radius: 10px;
		background: var(--primary);
		color: var(--on-primary);
	}
	.wordmark {
		font-family: var(--font-display);
		font-size: 20px;
		font-weight: 700;
	}
	.tagline {
		margin-top: 14px;
		font-size: var(--t-meta);
		line-height: 1.55;
		color: var(--muted);
		max-width: none;
	}
	.brand-col :global(.btn) {
		margin-top: 18px;
		border-radius: 10px;
	}
	.cols {
		display: flex;
		gap: 88px;
		padding-top: 2px;
	}
	.col {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 12px;
	}
	.col h3 {
		margin-bottom: 2px;
		font-family: var(--font-body);
		font-size: var(--t-meta);
		font-weight: 800;
		color: var(--ink);
	}
	.col a {
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.col a:hover {
		color: var(--primary);
	}
	.base {
		display: flex;
		justify-content: space-between;
		gap: 24px;
		margin-top: 36px;
		padding-top: 18px;
		border-top: 1px solid var(--border);
	}
	.base p {
		font-size: var(--t-caption);
		color: var(--dim);
		max-width: none;
	}
	.rights {
		flex: 0 0 auto;
		white-space: nowrap;
	}
	@media (max-width: 1023px) {
		.site-footer {
			width: calc(100% - 40px);
			padding-bottom: 120px;
		}
		.inner {
			flex-direction: column;
			gap: 28px;
		}
		.cols {
			gap: 64px;
			padding-top: 0;
		}
		.base {
			flex-direction: column;
			gap: 8px;
			margin-top: 28px;
		}
		.rights {
			white-space: normal;
		}
	}
</style>
