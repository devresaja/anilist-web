<script lang="ts">
	import type { Anime } from '../types';
	import { episodeCount, score, statusLabel } from '../utils/format';
	import { t } from '../i18n.svelte';
	import PosterArt from './PosterArt.svelte';
	import { trailerState } from '../trailer.svelte';

	let { anime }: { anime: Anime } = $props();

	let genres = $derived(
		anime.genres
			.slice(0, 3)
			.map((g) => g.name)
			.join(' · ') || t('common.genreUnknown')
	);
	let meta = $derived(
		[
			anime.year,
			episodeCount(anime.episodes),
			anime.studio ?? t('common.studioUnknown'),
			statusLabel(anime.status)
		]
			.filter(Boolean)
			.join(' · ')
	);
	let synopsis = $derived(
		(anime.synopsis ?? t('common.synopsisMissing')).replace(/\s+/g, ' ').trim()
	);
</script>

<article class="row">
	<a class="thumb" href="/anime/{anime.id}" tabindex="-1" aria-hidden="true">
		{#if anime.poster}
			<img src={anime.poster} alt="" loading="lazy" />
		{:else}
			<PosterArt {anime} initialSize={34} radius={10} />
		{/if}
	</a>

	<div class="main">
		<a class="title" href="/anime/{anime.id}">{anime.title}</a>
		<p class="genres">{genres}</p>
		<p class="meta">{meta}</p>
		<p class="synopsis">{synopsis}</p>
	</div>

	<div class="side">
		<div class="score-box">
			<span class="value">{score(anime.score)}</span>
			<span class="note">{t('common.of10')}</span>
		</div>
		{#if anime.trailerId}
			<button class="trailer" type="button" onclick={() => trailerState.open(anime)}>
				{t('common.watchTrailer')}
			</button>
		{:else}
			<a class="trailer" href="/anime/{anime.id}">{t('common.detail')}</a>
		{/if}
	</div>
</article>

<style>
	.row {
		display: grid;
		grid-template-columns: 78px minmax(0, 1fr) 148px;
		gap: 16px;
		padding: 16px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}
	.row:hover {
		background: var(--surface-alt);
	}
	.thumb {
		position: relative;
		display: block;
		height: 104px;
		border-radius: 10px;
		overflow: hidden;
		background: var(--surface-alt);
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.main {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 3px;
	}
	.title {
		color: var(--ink);
		font-family: var(--font-display);
		font-size: 19px;
		font-weight: 600;
		line-height: 1.25;
		text-decoration: none;
	}
	.title:hover {
		color: var(--primary);
		text-decoration: none;
	}
	.genres,
	.meta,
	.synopsis {
		font-size: var(--t-meta);
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.synopsis {
		color: var(--muted-deep);
		margin-top: 4px;
	}
	.side {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		justify-content: space-between;
		padding-right: 20px;
	}
	.score-box {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		line-height: 1.15;
		margin-right: 48px;
	}
	.value {
		color: var(--gold);
		font-family: var(--font-display);
		font-size: 17px;
		font-weight: 700;
	}
	.note {
		color: var(--dim);
		font-size: var(--t-caption);
		font-weight: 600;
	}
	.trailer {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 148px;
		height: 36px;
		border-radius: 10px;
		background: var(--primary-soft);
		color: var(--primary);
		font-size: var(--t-meta);
		font-weight: 700;
		text-decoration: none;
	}
	.trailer:hover {
		background: var(--primary-soft-hover);
		text-decoration: none;
	}
	@media (max-width: 1023px) {
		.row {
			grid-template-columns: 64px minmax(0, 1fr);
			gap: 12px;
			padding: 12px;
		}
		.thumb {
			height: 86px;
			border-radius: 8px;
		}
		.side {
			grid-column: 1 / -1;
			flex-direction: row-reverse;
			align-items: center;
		}
		.score-box {
			flex-direction: row;
			align-items: baseline;
			gap: 4px;
		}
		.title {
			font-size: var(--t-body);
		}
	}
</style>
