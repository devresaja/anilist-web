<script lang="ts">
	import { goto } from '$app/navigation';
	import type { CatalogueFilters, Genre } from '../types';
	import { t } from '../i18n.svelte';

	let {
		filters,
		genres = [],
		closeHref = '/cari'
	}: {
		filters: CatalogueFilters;
		genres?: Genre[];
		closeHref?: string;
	} = $props();

	let formEl = $state<HTMLFormElement | null>(null);
	let showAllGenres = $state(false);

	let visibleGenres = $derived(
		showAllGenres
			? genres
			: genres.filter((genre, index) => index < 6 || filters.genres.includes(genre.id))
	);

	let year = new Date().getFullYear();
	let recentLabel = $derived(t('search.recentYears', { from: year - 3, to: year }));

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (!formEl) return;
		const data = new FormData(formEl);
		const params = new URLSearchParams();
		const genres: string[] = [];
		for (const [key, value] of data.entries()) {
			const text = String(value).trim();
			if (!text || text === '0') continue;
			if (key === 'genres') {
				genres.push(text);
				continue;
			}
			params.append(key, text);
		}
		if (genres.length) params.set('genres', [...new Set(genres)].sort((a, b) => Number(a) - Number(b)).join(','));
		goto(`/cari${params.size ? `?${params.toString()}` : ''}`);
	}
</script>

<form bind:this={formEl} class="filter-panel" onsubmit={submit}>
	<div class="rail-head">
		<h2>{t('search.filterTitle')}</h2>
		<a href={closeHref}>{t('search.reset')}</a>
	</div>

	<input type="hidden" name="order" value={filters.orderBy} />

	<label class="field">
		<span>{t('search.keyword')}</span>
		<input type="search" name="q" value={filters.query} placeholder={t('search.keywordPlaceholder')} autocomplete="off" />
	</label>

	<hr />

	<fieldset>
		<legend>{t('search.genre')}</legend>
		<div class="options genre-options">
			{#each visibleGenres as genre (genre.id)}
				<label class="check">
					<input type="checkbox" name="genres" value={genre.id} checked={filters.genres.includes(genre.id)} />
					<span>{genre.name}</span>
				</label>
			{/each}
		</div>
		{#if genres.length > 6}
			<button class="show-all" type="button" onclick={() => (showAllGenres = !showAllGenres)}>
				{showAllGenres
					? t('search.showFewerGenres')
					: t('search.showAllGenres', { count: genres.length })}
			</button>
		{/if}
	</fieldset>

	<hr />

	<fieldset>
		<legend>{t('search.status')}</legend>
		<div class="options">
			<label class="radio">
				<input type="radio" name="status" value="" checked={filters.status === null} />
				<span>{t('search.allStatus')}</span>
			</label>
			<label class="radio">
				<input type="radio" name="status" value="airing" checked={filters.status === 'airing'} />
				<span>{t('status.airing')}</span>
			</label>
			<label class="radio">
				<input type="radio" name="status" value="complete" checked={filters.status === 'complete'} />
				<span>{t('status.complete')}</span>
			</label>
			<label class="radio">
				<input type="radio" name="status" value="upcoming" checked={filters.status === 'upcoming'} />
				<span>{t('status.upcoming')}</span>
			</label>
		</div>
	</fieldset>

	<hr />

	<fieldset>
		<legend>{t('search.year')}</legend>
		<div class="options">
			<label class="radio">
				<input type="radio" name="year" value="" checked={filters.year === null} />
				<span>{t('search.allYears')}</span>
			</label>
			<label class="radio">
				<input type="radio" name="year" value="recent" checked={filters.year === 'recent'} />
				<span>{recentLabel}</span>
			</label>
			<label class="radio">
				<input type="radio" name="year" value="mid" checked={filters.year === 'mid'} />
				<span>{t('search.midYears')}</span>
			</label>
			<label class="radio">
				<input type="radio" name="year" value="old" checked={filters.year === 'old'} />
				<span>{t('search.oldYears')}</span>
			</label>
		</div>
	</fieldset>

	<hr />

	<label class="field">
		<span>{t('search.minScore')}</span>
		<select name="score" value={String(filters.minScore || 0)}>
			<option value="0">{t('search.anyScore')}</option>
			<option value="7">{t('search.score7')}</option>
			<option value="8">{t('search.score8')}</option>
			<option value="9">{t('search.score9')}</option>
		</select>
	</label>

	<button class="apply" type="submit">{t('search.apply')}</button>
</form>

<style>
	.filter-panel {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-panel);
		background: var(--surface);
	}
	.rail-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	h2 {
		font-size: 17px;
	}
	.rail-head a {
		font-size: var(--t-meta);
		font-weight: 700;
	}
	hr {
		width: 100%;
		height: 1px;
		border: 0;
		margin: 0;
		background: var(--border);
	}
	.field {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.field > span,
	legend {
		font-size: var(--t-meta);
		font-weight: 700;
		color: var(--muted);
		padding: 0;
	}
	.field input,
	.field select {
		width: 100%;
		height: 40px;
		padding-inline: 12px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--bg);
		color: var(--ink);
		font: inherit;
		font-size: var(--t-meta);
		outline: none;
	}
	.field input:focus,
	.field select:focus {
		border-color: var(--primary);
	}
	fieldset {
		display: flex;
		flex-direction: column;
		gap: 10px;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.options {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.genre-options {
		padding-right: 4px;
	}
	.show-all {
		align-self: flex-start;
		padding: 0;
		color: var(--primary);
		font-size: var(--t-caption);
		font-weight: 700;
	}
	.check,
	.radio {
		display: flex;
		align-items: center;
		gap: 10px;
		font-size: var(--t-meta);
		color: var(--muted);
		cursor: pointer;
	}
	.check input,
	.radio input {
		position: relative;
		width: 16px;
		height: 16px;
		margin: 0;
		flex: 0 0 auto;
		appearance: none;
		border: 1.5px solid var(--border);
		background: transparent;
	}
	.check input {
		border-radius: 4px;
	}
	.radio input {
		border-width: 2px;
		border-radius: 50%;
	}
	.check input:checked {
		border-color: var(--primary);
		background: var(--primary);
	}
	.check input:checked::after {
		content: '';
		position: absolute;
		left: 4px;
		top: 1px;
		width: 5px;
		height: 9px;
		border: solid var(--on-primary);
		border-width: 0 2px 2px 0;
		transform: rotate(45deg);
	}
	.radio input:checked {
		border-color: var(--primary);
	}
	.radio input:checked::after {
		content: '';
		position: absolute;
		inset: 3px;
		border-radius: 50%;
		background: var(--primary);
	}
	.check:has(input:checked),
	.radio:has(input:checked) {
		color: var(--ink);
		font-weight: 700;
	}
	.apply {
		height: 40px;
		margin-top: 4px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface-alt);
		color: var(--ink);
		font-size: var(--t-meta);
		font-weight: 700;
	}
	.apply:hover {
		background: var(--surface-high);
	}
</style>
