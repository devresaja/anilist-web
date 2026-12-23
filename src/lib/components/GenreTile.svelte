<script lang="ts">
	import type { Genre } from '../types';
	import { getLocale, t } from '../i18n.svelte';

	let { genre }: { genre: Genre } = $props();

	let count = $derived(
		genre.count != null
			? t('explore.titlesCount', {
					count: new Intl.NumberFormat(getLocale() === 'id' ? 'id-ID' : 'en-GB').format(genre.count)
				})
			: t('explore.catalogFallback')
	);
</script>

<a class="tile" href="/cari?genres={genre.id}">
	<span class="motif" aria-hidden="true"></span>
	<span class="name">{genre.name}</span>
	<span class="count">{count}</span>
	<span class="arrow">{t('explore.viewTitles')}</span>
</a>

<style>
	.tile {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 112px;
		padding: 22px 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
		color: var(--ink);
		overflow: hidden;
		text-decoration: none;
		transition: background-color var(--fast) var(--ease);
	}
	.tile:hover {
		background: var(--surface-alt);
		text-decoration: none;
	}
	.motif {
		position: absolute;
		width: 132px;
		height: 132px;
		top: -26px;
		right: -16px;
		border-radius: 50%;
		background: rgba(61, 216, 197, 0.12);
	}
	.name {
		position: relative;
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 600;
		line-height: 1.2;
	}
	.count {
		position: relative;
		margin-top: 6px;
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.arrow {
		position: relative;
		margin-top: 10px;
		font-size: var(--t-meta);
		font-weight: 700;
		color: var(--primary);
	}
	@media (max-width: 1023px) {
		.tile {
			min-height: 54px;
			padding: 0 16px;
			align-items: center;
			justify-content: center;
			border-radius: var(--r-pill);
		}
		.motif,
		.count,
		.arrow {
			display: none;
		}
		.name {
			font-family: var(--font-body);
			font-size: var(--t-meta);
			font-weight: 700;
		}
	}
</style>
