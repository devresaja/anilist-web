<script lang="ts">
	import type { Anime } from '../types';
	import { score } from '../utils/format';
	import { t } from '../i18n.svelte';
	import PosterArt from './PosterArt.svelte';

	let { anime }: { anime: Anime } = $props();

	let meta = $derived(
		[
			anime.year,
			anime.episodes
				? `${anime.episodes} ${t('common.episodeShort')}`
				: null
		]
			.filter(Boolean)
			.join(' · ') || null
	);
</script>

<a class="card" href="/anime/{anime.id}" aria-label="{anime.title} — {t('common.detail')}">
	<div class="poster">
		{#if anime.poster}
			<img src={anime.poster} alt={anime.title} loading="lazy" />
		{:else}
			<PosterArt {anime} initialSize={60} />
		{/if}
		{#if anime.score != null}
			<span class="score">{score(anime.score)}</span>
		{/if}
	</div>
	<div class="body">
		<h3>{anime.title}</h3>
		{#if meta}<p>{meta}</p>{/if}
	</div>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--border);
		border-radius: 14px;
		background: var(--surface);
		color: var(--ink);
		overflow: hidden;
		text-decoration: none;
		transition: background-color var(--fast) var(--ease);
	}
	.card:hover {
		background: var(--surface-alt);
		text-decoration: none;
	}
	.poster {
		position: relative;
		aspect-ratio: 176 / 198;
		background: var(--surface-alt);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.score {
		position: absolute;
		top: 10px;
		left: 10px;
		min-width: 48px;
		height: 23px;
		padding-inline: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		background: var(--gold);
		color: var(--on-gold);
		font-size: var(--t-caption);
		font-weight: 800;
	}
	.body {
		padding: 12px;
	}
	h3 {
		font-family: var(--font-body);
		font-size: var(--t-body);
		font-weight: 800;
		line-height: 1.25;
		min-height: 2.5em;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	p {
		margin-top: 6px;
		font-size: var(--t-caption);
		color: var(--muted);
	}
</style>
