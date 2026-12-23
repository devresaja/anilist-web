<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import type { Anime, CatalogueFilters, Genre } from '../../lib/types';
	import type { Loaded } from '../../lib/api/settle';
	import { score } from '../../lib/utils/format';
	import { t } from '../../lib/i18n.svelte';
	import FilterPanel from '../../lib/components/FilterPanel.svelte';
	import ResultRow from '../../lib/components/ResultRow.svelte';
	import AnimeCardCompact from '../../lib/components/AnimeCardCompact.svelte';
	import Chip from '../../lib/components/Chip.svelte';
	import StatePanel from '../../lib/components/StatePanel.svelte';

	let {
		data
	}: {
		data: {
			feed: Promise<Loaded<[{ items: Anime[]; hasNext: boolean; total: number }, Genre[]]>>;
			filters: CatalogueFilters;
			page: number;
		};
	} = $props();

	let filtersOpen = $state(false);
	let mobileQuery = $state('');

	// Selaraskan input saat saringan di URL berubah.
	$effect(() => {
		mobileQuery = data.filters.query;
	});

	let activeCount = $derived(
		(data.filters.genres.length ? 1 : 0) +
			(data.filters.status ? 1 : 0) +
			(data.filters.year ? 1 : 0) +
			(data.filters.minScore ? 1 : 0)
	);

	let orderLabels: Record<CatalogueFilters['orderBy'], string> = $derived({
		score: t('search.sortScore'),
		popularity: t('search.sortPopularity'),
		start_date: t('search.sortNewest')
	});

	function paramsFromFilters(overrides: Record<string, string | null> = {}) {
		const params = new URLSearchParams();
		const values: Record<string, string | null> = {
			q: data.filters.query || null,
			genres: data.filters.genres.length ? data.filters.genres.join(',') : null,
			status: data.filters.status,
			year: data.filters.year,
			score: data.filters.minScore ? String(data.filters.minScore) : null,
			order: data.filters.orderBy === 'score' ? null : data.filters.orderBy,
			...overrides
		};
		for (const [key, value] of Object.entries(values)) {
			if (value) params.set(key, value);
		}
		return params;
	}

	function hrefWith(overrides: Record<string, string | null>) {
		const params = paramsFromFilters(overrides);
		return `/cari${params.size ? `?${params.toString()}` : ''}`;
	}

	function removeGenre(id: number) {
		const next = data.filters.genres.filter((genreId) => genreId !== id);
		return hrefWith({ genres: next.length ? next.join(',') : null });
	}

	function pageHref(page: number) {
		const params = paramsFromFilters();
		if (page > 1) params.set('page', String(page));
		return `/cari${params.size ? `?${params.toString()}` : ''}`;
	}

	function applyOrder(order: string) {
		const params = paramsFromFilters({ order: order === 'score' ? null : order });
		goto(`/cari${params.size ? `?${params.toString()}` : ''}`);
	}

	function mobileSearch(event: SubmitEvent) {
		event.preventDefault();
		const params = paramsFromFilters({
			q: mobileQuery.trim() || null
		});
		goto(`/cari${params.size ? `?${params.toString()}` : ''}`);
	}

	function activeLabels(genres: Genre[]) {
		const labels = data.filters.genres.map(
			(id) => genres.find((genre) => genre.id === id)?.name ?? `Genre ${id}`
		);
		if (data.filters.status) {
			labels.push(
				data.filters.status === 'airing'
					? t('status.airing')
					: data.filters.status === 'complete'
						? t('status.complete')
						: t('status.upcoming')
			);
		}
		if (data.filters.year) {
			const year = new Date().getFullYear();
			labels.push(
				data.filters.year === 'recent'
					? t('search.recentYears', { from: year - 3, to: year })
					: data.filters.year === 'mid'
						? t('search.midYears')
						: t('search.oldYears')
			);
		}
		if (data.filters.minScore) {
			labels.push(t('search.scoreChip', { score: score(data.filters.minScore) }));
		}
		return labels;
	}
</script>

<svelte:head>
	<title>{data.filters.query ? t('search.tabQuery', { query: data.filters.query }) : t('search.tab')}</title>
</svelte:head>

{#await data.feed}
	<div class="page">
		<div class="head">
			<h1>{data.filters.query ? t('search.resultsFor', { query: data.filters.query }) : t('search.title')}</h1>
			<p>{t('search.loading')}</p>
		</div>
		<div class="layout">
			<div class="rail-skeleton"></div>
			<div class="rows">
				{#each Array(3) as _, i (i)}
					<div class="row-skeleton"></div>
				{/each}
			</div>
		</div>
	</div>
{:then result}
	{#if result.ok}
		{@const [results, genres] = result.data}
		{@const labels = activeLabels(genres)}
		{@const railGenres = [...genres].sort((a, b) => (b.count ?? 0) - (a.count ?? 0))}
		<div class="page">
			<div class="head">
				<h1>{data.filters.query ? t('search.resultsFor', { query: data.filters.query }) : t('search.title')}</h1>
				<p>
					{t('search.count', {
						total: results.total,
						order: orderLabels[data.filters.orderBy].toLowerCase(),
						filters: labels.length
							? t('search.activeFilters', { filters: labels.join(', ') })
							: t('search.noFilters')
					})}
				</p>
			</div>

			<form class="mobile-search" role="search" onsubmit={mobileSearch}>
				<svg width="17" height="17" viewBox="0 0 17 17" aria-hidden="true">
					<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
					<path d="M11 11l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
				</svg>
				<input bind:value={mobileQuery} name="q" placeholder={t('search.placeholder')} aria-label={t('search.aria')} />
				{#if mobileQuery}
					<button type="button" class="clear" onclick={() => (mobileQuery = '')} aria-label={t('search.clearAria')}>×</button>
				{/if}
			</form>

			<div class="layout">
				<aside class="rail desktop-rail" aria-label={t('search.filterTitle')}>
					<FilterPanel filters={data.filters} genres={railGenres} />
				</aside>

				<section class="results" aria-label={t('search.results')}>
					<div class="results-head">
						<span class="count">
							{#if results.items.length}
								{t('search.range', {
									start: (data.page - 1) * 18 + 1,
									end: (data.page - 1) * 18 + results.items.length,
									total: results.total
								})}
							{:else}
								{t('search.zero', { total: results.total })}
							{/if}
						</span>
						<div class="controls">
							<button class="filter-toggle" type="button" onclick={() => (filtersOpen = !filtersOpen)} aria-expanded={filtersOpen}>
								{activeCount ? t('search.filterButtonCount', { count: activeCount }) : t('search.filterButton')}
							</button>
							<div class="sort">
								<span class="sort-label">{t('search.sort')}</span>
								<select value={data.filters.orderBy} onchange={(event) => applyOrder(event.currentTarget.value)} aria-label={t('search.sortAria')}>
									<option value="score">{t('search.sortScore')}</option>
									<option value="popularity">{t('search.sortPopularity')}</option>
									<option value="start_date">{t('search.sortNewest')}</option>
								</select>
							</div>
						</div>
					</div>

					{#if labels.length}
						<div class="active-chips" aria-label={t('search.activeLabel')}>
							{#each data.filters.genres as id (id)}
								<Chip label={railGenres.find((g) => g.id === id)?.name ?? `Genre ${id}`} href={removeGenre(id)} active removable />
							{/each}
							{#if data.filters.status}
								<Chip
									label={data.filters.status === 'airing' ? t('status.airing') : data.filters.status === 'complete' ? t('status.complete') : t('status.upcoming')}
									href={hrefWith({ status: null })}
									active
									removable
								/>
							{/if}
							{#if data.filters.year}
								<Chip
									label={data.filters.year === 'recent'
										? t('search.recentYears', { from: new Date().getFullYear() - 3, to: new Date().getFullYear() })
										: data.filters.year === 'mid'
											? t('search.midYears')
											: t('search.oldYears')}
									href={hrefWith({ year: null })}
									active
									removable
								/>
							{/if}
							{#if data.filters.minScore}
								<Chip
									label={t('search.scoreChip', { score: score(data.filters.minScore) })}
									href={hrefWith({ score: null })}
									active
									removable
								/>
							{/if}
						</div>
					{/if}

					<div class="mobile-filter" class:open={filtersOpen}>
						<FilterPanel filters={data.filters} genres={railGenres} />
					</div>

					{#if results.items.length}
						<div class="rows">
							{#each results.items as anime (anime.id)}
								<ResultRow {anime} />
							{/each}
						</div>

						<div class="mobile-grid">
							{#each results.items as anime (anime.id)}
								<AnimeCardCompact {anime} />
							{/each}
						</div>

						{#if data.page > 1 || results.hasNext}
							<nav class="pager" aria-label={t('search.pagination')}>
								{#if data.page > 1}
									<a href={pageHref(data.page - 1)}>{t('search.previous')}</a>
								{:else}
									<span></span>
								{/if}
								<span class="pager-now">{t('search.page', { page: data.page })}</span>
								{#if results.hasNext}
									<a href={pageHref(data.page + 1)}>{t('search.next')}</a>
								{:else}
									<span></span>
								{/if}
							</nav>
						{/if}
					{:else}
						<StatePanel
							title={t('search.emptyTitle')}
							message={t('search.emptyMessage')}
							actionLabel={t('search.emptyAction')}
							href="/cari"
						/>
					{/if}

					<p class="hint">{t('search.hint')}</p>
				</section>
			</div>
		</div>
	{:else}
		<div class="page">
			<div class="head">
				<h1>{data.filters.query ? t('search.resultsFor', { query: data.filters.query }) : t('search.title')}</h1>
				<p>{t('search.loadingSub')}</p>
			</div>
			<StatePanel
				tone="error"
				title={t('search.errorTitle')}
				message={t('search.errorMessage', { error: result.error })}
				actionLabel={t('common.retry')}
				onaction={invalidateAll}
			/>
		</div>
	{/if}
{/await}

<style>
	.head {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-top: 16px;
	}
	.head h1 {
		font-size: var(--t-title);
	}
	.head p {
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.mobile-search {
		display: none;
	}
	.layout {
		display: grid;
		grid-template-columns: 264px minmax(0, 1fr);
		gap: 32px;
		align-items: start;
		margin-top: 32px;
	}
	.rail {
		align-self: start;
	}
	.rail-skeleton {
		height: 672px;
		border: 1px solid var(--border);
		border-radius: var(--r-panel);
		background: var(--surface);
	}
	.results {
		min-width: 0;
	}
	.results-head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
		min-height: 36px;
	}
	.sort {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.sort-label {
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.sort select {
		width: 190px;
		height: 36px;
		padding-inline: 14px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface-alt);
		color: var(--ink);
		font: inherit;
		font-size: var(--t-meta);
		font-weight: 700;
	}
	.count {
		order: 2;
		margin-left: auto;
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.controls {
		order: 1;
		display: flex;
		align-items: flex-end;
		gap: 16px;
	}
	.filter-toggle {
		display: none;
	}
	.active-chips {
		display: none;
	}
	.mobile-filter,
	.mobile-grid {
		display: none;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: 16px;
		margin-top: 20px;
	}
	.row-skeleton {
		height: 136px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
	}
	.pager {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 24px;
		font-size: var(--t-meta);
	}
	.pager a {
		font-weight: 700;
	}
	.pager-now {
		color: var(--muted);
	}
	.hint {
		margin-top: 32px;
		font-size: var(--t-caption);
		color: var(--dim);
	}
	@media (max-width: 1279px) and (min-width: 1024px) {
		.layout {
			grid-template-columns: 244px minmax(0, 1fr);
			gap: 24px;
		}
	}
	@media (max-width: 1023px) {
		.head {
			padding-top: 8px;
			gap: 6px;
		}
		.head h1 {
			font-size: var(--t-title-sm);
		}
		.head p {
			display: none;
		}
		.mobile-search {
			display: flex;
			align-items: center;
			gap: 12px;
			height: 48px;
			margin-top: 20px;
			padding-inline: 15px;
			border: 1px solid var(--border);
			border-radius: 12px;
			background: var(--surface);
			color: var(--dim);
		}
		.mobile-search:focus-within {
			border-color: var(--primary);
		}
		.mobile-search input {
			flex: 1;
			min-width: 0;
			height: 100%;
			border: 0;
			background: transparent;
			color: var(--ink);
			font: inherit;
			font-size: var(--t-meta);
			outline: none;
		}
		.clear {
			color: var(--muted);
			font-size: 20px;
			line-height: 1;
			padding: 4px;
		}
		.layout {
			display: block;
			margin-top: 20px;
		}
		.desktop-rail,
		.rows,
		.hint {
			display: none;
		}
		.results-head {
			align-items: center;
			min-height: 0;
		}
		.count {
			order: 0;
			margin-left: 0;
			font-size: var(--t-caption);
			white-space: nowrap;
		}
		.controls {
			order: 1;
			align-items: center;
			margin-left: auto;
			gap: 10px;
		}
		.sort {
			flex-direction: row;
			align-items: center;
			gap: 8px;
		}
		.sort-label {
			display: none;
		}
		.sort select {
			width: auto;
			height: 34px;
			padding-inline: 10px;
			font-size: var(--t-caption);
		}
		.filter-toggle {
			display: inline-flex;
			align-items: center;
			height: 34px;
			padding-inline: 12px;
			border: 1px solid var(--border);
			border-radius: var(--r-pill);
			background: var(--surface-alt);
			color: var(--ink);
			font-size: var(--t-caption);
			font-weight: 700;
		}
		.active-chips {
			display: flex;
			gap: 8px;
			margin-top: 14px;
			overflow-x: auto;
			scrollbar-width: none;
			margin-inline: calc(var(--page-pad) * -1);
			padding-inline: var(--page-pad);
		}
		.active-chips::-webkit-scrollbar {
			display: none;
		}
		.mobile-filter {
			display: none;
			margin-top: 16px;
		}
		.mobile-filter.open {
			display: block;
		}
		.mobile-grid {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 14px;
			margin-top: 20px;
		}
		.pager {
			margin-top: 20px;
		}
	}
</style>
