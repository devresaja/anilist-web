<script lang="ts">
	import type { Mood } from '../types';
	import { t } from '../i18n.svelte';

	let { mood, href }: { mood: Mood; href: string } = $props();
</script>

<a class="tile" {href}>
	<span class="dot" aria-hidden="true"></span>
	<span class="label">{t(`mood.${mood.key}`)}</span>
	<span class="genres">{mood.genres.join(', ')}</span>
</a>

<style>
	.tile {
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		width: 190px;
		height: 104px;
		padding: 18px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
		color: var(--ink);
		text-decoration: none;
		transition: background-color var(--fast) var(--ease);
	}
	.tile:hover {
		background: var(--surface-alt);
		text-decoration: none;
	}
	.dot {
		width: 8px;
		height: 8px;
		margin-bottom: 8px;
		border-radius: 50%;
		background: var(--primary);
	}
	.label {
		font-family: var(--font-display);
		font-size: 17px;
		font-weight: 600;
		line-height: 1.2;
	}
	.genres {
		margin-top: 6px;
		font-size: var(--t-meta);
		color: var(--muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	@media (max-width: 1023px) {
		.tile {
			width: 100%;
			height: 54px;
			padding: 0 16px;
			flex-direction: row;
			align-items: center;
			gap: 8px;
			border-radius: var(--r-pill);
		}
		.dot {
			display: none;
		}
		.label {
			font-family: var(--font-body);
			font-size: var(--t-meta);
			font-weight: 700;
			width: 100%;
			text-align: center;
		}
		.genres {
			display: none;
		}
	}
</style>
