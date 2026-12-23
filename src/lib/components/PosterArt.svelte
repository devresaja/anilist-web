<script lang="ts">
	import type { Anime } from '../types';
	import { posterTone } from '../api/anime';

	let {
		anime,
		radius = 0,
		initialSize = 76,
		label = null,
		labelMobile = null,
		class: extra = ''
	}: {
		anime: Pick<Anime, 'id' | 'title'>;
		radius?: number;
		initialSize?: number;
		label?: string | null;
		labelMobile?: string | null;
		class?: string;
	} = $props();

	let tone = $derived(posterTone(anime));
	let initial = $derived(anime.title.trim().charAt(0).toUpperCase() || '?');
</script>

<div
	class="poster-art {extra}"
	style="--tone: var(--poster-{tone}); --radius: {radius}px; --initial: {initialSize}px"
	aria-hidden="true"
>
	<span class="motif motif-a"></span>
	<span class="motif motif-b"></span>
	<span class="initial">{initial}</span>
	{#if label}<span class="label label-desktop">{label}</span>{/if}
	{#if labelMobile}<span class="label label-mobile">{labelMobile}</span>{/if}
</div>

<style>
	.poster-art {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border-radius: var(--radius);
		background: var(--tone);
	}
	.motif {
		position: absolute;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.18);
	}
	.motif-a {
		width: 72%;
		aspect-ratio: 1;
		top: 6%;
		right: -22%;
	}
	.motif-b {
		width: 38%;
		aspect-ratio: 1;
		top: 24%;
		right: -5%;
		background: rgba(255, 255, 255, 0.14);
	}
	.initial {
		position: absolute;
		left: 7%;
		bottom: 4%;
		font-family: var(--font-display);
		font-size: var(--initial);
		font-weight: 700;
		line-height: 1;
		color: var(--on-poster);
	}
	.label {
		position: absolute;
		left: 7%;
		bottom: 3%;
		font-family: var(--font-display);
		font-size: 13px;
		font-weight: 600;
		color: var(--on-poster);
	}
	.label-mobile {
		display: none;
	}
	@media (max-width: 1023px) {
		.label-desktop {
			display: none;
		}
		.label-mobile {
			display: block;
		}
	}
</style>
