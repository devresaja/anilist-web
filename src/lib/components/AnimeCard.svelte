<script lang="ts">
	import type { Anime } from '../types';
	import { compactNumber, score } from '../utils/format';
	import { t } from '../i18n.svelte';
	import PosterArt from './PosterArt.svelte';

	let { anime }: { anime: Anime } = $props();

	let meta = $derived(
		[
			anime.year ?? anime.season ?? null,
			anime.episodes
				? `${anime.episodes} ${t(anime.episodes === 1 ? 'common.episode' : 'common.episodes')}`
				: null
		]
			.filter(Boolean)
			.join(' · ') ||
			(anime.members ? compactNumber(anime.members) : null)
	);
</script>

<a class="card" href="/anime/{anime.id}" aria-label="{anime.title} — {t('common.detail')}">
	<div class="poster">
		{#if anime.poster}
			<img src={anime.poster} alt={anime.title} loading="lazy" />
		{:else}
			<PosterArt {anime} />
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
		width: 220px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
		color: var(--ink);
		overflow: hidden;
		text-decoration: none;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}
	.card:hover {
		background: var(--surface-alt);
		border-color: var(--surface-high);
		text-decoration: none;
	}
	.poster {
		position: relative;
		height: 248px;
		background: var(--surface-alt);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.score {
		position: absolute;
		top: 12px;
		left: 12px;
		min-width: 54px;
		height: 25px;
		padding-inline: 8px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		background: var(--gold);
		color: var(--on-gold);
		font-size: var(--t-meta);
		font-weight: 800;
	}
	.body {
		padding: 14px;
	}
	h3 {
		font-family: var(--font-body);
		font-size: 17px;
		font-weight: 800;
		line-height: 1.2;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	p {
		margin-top: 8px;
		font-size: var(--t-meta);
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	@media (max-width: 1023px) {
		.card {
			width: 176px;
			border-radius: 14px;
		}
		.poster {
			height: 198px;
		}
		.body {
			padding: 12px;
		}
		h3 {
			font-size: var(--t-body);
		}
		p {
			font-size: var(--t-caption);
		}
	}
</style>
