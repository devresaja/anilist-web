<script lang="ts">
	import { t } from '../../lib/i18n.svelte';

	const sections = [
		['privacy.s1Title', 'privacy.s1'],
		['privacy.s2Title', 'privacy.s2'],
		['privacy.s3Title', 'privacy.s3'],
		['privacy.s4Title', 'privacy.s4'],
		['privacy.s5Title', 'privacy.s5']
	] as const;
</script>

<svelte:head>
	<title>{t('privacy.tab')}</title>
</svelte:head>

<div class="page">
	<article class="doc">
		<header class="head">
			<span class="eyebrow">{t('footer.legal')}</span>
			<h1>{t('privacy.title')}</h1>
			<p class="updated">{t('privacy.updated')}</p>
		</header>

		<p class="intro">{t('privacy.intro')}</p>

		{#each sections as [titleKey, bodyKey] (titleKey)}
			<section>
				<h2>{t(titleKey)}</h2>
				<p>{t(bodyKey)}</p>
			</section>
		{/each}
	</article>
</div>

<style>
	.doc {
		max-width: 720px;
	}
	.head {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.eyebrow {
		font-size: var(--t-caption);
		font-weight: 800;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--primary);
	}
	.head h1 {
		font-size: var(--t-title);
	}
	.updated {
		font-size: var(--t-meta);
		color: var(--dim);
	}
	.intro {
		margin-top: 24px;
		padding: 18px 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
		font-size: var(--t-lead);
		line-height: 1.6;
		color: var(--ink);
		max-width: none;
	}
	section {
		margin-top: 32px;
	}
	section h2 {
		font-size: var(--t-card);
	}
	section p {
		margin-top: 10px;
		font-size: var(--t-body);
		line-height: 1.7;
		color: var(--muted);
	}
	@media (max-width: 1023px) {
		.head h1 {
			font-size: var(--t-title-sm);
		}
		.intro {
			margin-top: 18px;
			padding: 16px;
			font-size: var(--t-body);
		}
		section {
			margin-top: 26px;
		}
	}
</style>
