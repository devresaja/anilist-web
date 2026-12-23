<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import type { Genre, ScheduleEntry } from '../../lib/types';
	import type { Loaded } from '../../lib/api/settle';
	import { longDate } from '../../lib/utils/format';
	import { MOODS, moodHref } from '../../lib/utils/moods';
	import { t } from '../../lib/i18n.svelte';
	import SectionHeader from '../../lib/components/SectionHeader.svelte';
	import GenreTile from '../../lib/components/GenreTile.svelte';
	import MoodTile from '../../lib/components/MoodTile.svelte';
	import AnimeCard from '../../lib/components/AnimeCard.svelte';
	import SkeletonCard from '../../lib/components/SkeletonCard.svelte';
	import StatePanel from '../../lib/components/StatePanel.svelte';

	let {
		data
	}: {
		data: { feed: Promise<Loaded<[Genre[], ScheduleEntry[]]>>; day: string };
	} = $props();

	let query = $state('');
	let now = new Date();
	let today = $derived(longDate(now));

	const PREFERRED = [
		'Action',
		'Adventure',
		'Comedy',
		'Drama',
		'Fantasy',
		'Mystery',
		'Romance',
		'Sci-Fi',
		'Slice of Life',
		'Supernatural'
	];

	function pickGenres(list: Genre[]) {
		const picked = PREFERRED.map((name) => list.find((genre) => genre.name === name)).filter(
			(genre): genre is Genre => Boolean(genre)
		);
		const rest = list
			.filter((genre) => !picked.some((item) => item.id === genre.id))
			.sort((a, b) => (b.count ?? 0) - (a.count ?? 0));
		return [...picked, ...rest].slice(0, 8);
	}

	function search(event: SubmitEvent) {
		event.preventDefault();
		const value = query.trim();
		goto(value ? `/cari?q=${encodeURIComponent(value)}` : '/cari');
	}
</script>

<svelte:head>
	<title>{t('explore.tab')}</title>
</svelte:head>

{#await data.feed}
	<div class="page">
		<div class="head">
			<h1>{t('explore.title')}</h1>
			<p>{t('explore.loading')}</p>
		</div>
		<div class="genre-grid">
			{#each Array(8) as _, i (i)}
				<div class="tile-skeleton"></div>
			{/each}
		</div>
		<div class="rail rail-cards"><SkeletonCard count={5} /></div>
	</div>
{:then result}
	{#if result.ok}
		{@const [genres, todayEntries] = result.data}
		{@const topGenres = pickGenres(genres)}
		<div class="page">
			<div class="head">
				<h1>{t('explore.title')}</h1>
				<p>{t('explore.sub', { count: genres.length })}</p>
			</div>

			<form class="search-entry" role="search" onsubmit={search}>
				<svg width="16" height="16" viewBox="0 0 17 17" aria-hidden="true">
					<circle cx="7" cy="7" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
					<path d="M11 11l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
				</svg>
				<input bind:value={query} name="q" placeholder={t('search.placeholder')} aria-label={t('header.search')} />
			</form>

			<section class="section">
				<SectionHeader title={t('explore.genreTitle')} href="/cari" linkLabel={t('explore.allGenres')} />
				<div class="genre-grid">
					{#each topGenres as genre (genre.id)}
						<GenreTile {genre} />
					{/each}
				</div>
			</section>

			<section class="section">
				<div class="mood-head">
					<h2>{t('explore.moodsTitle')}</h2>
					<p>{t('explore.moodsSub')}</p>
				</div>
				<div class="mood-grid">
					{#each MOODS as mood (mood.key)}
						<div class="mood-item">
							<MoodTile {mood} href={moodHref(mood, genres)} />
						</div>
					{/each}
				</div>
			</section>

			<section class="section">
				<SectionHeader
					title={t('explore.todayTitle')}
					sub={t('explore.todaySub', { date: today })}
					href="/jadwal"
					linkLabel={t('explore.openSchedule')}
				/>
				<div class="rail rail-cards today-rail">
					{#each todayEntries.slice(0, 8) as entry (entry.anime.id)}
						<AnimeCard anime={entry.anime} />
					{/each}
				</div>
			</section>

			<aside class="note">
				<p>{t('explore.note')}</p>
			</aside>
		</div>
	{:else}
		<div class="page">
			<div class="head">
				<h1>{t('explore.title')}</h1>
			</div>
			<StatePanel
				tone="error"
				title={t('explore.errorTitle')}
				message={t('explore.errorMessage', { error: result.error })}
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
	.search-entry {
		display: none;
	}
	.section {
		margin-top: 48px;
	}
	.genre-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 20px;
		margin-top: 12px;
	}
	.tile-skeleton {
		height: 112px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
	}
	.mood-head {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}
	.mood-head h2 {
		font-size: var(--t-section);
	}
	.mood-head p {
		font-size: var(--t-meta);
		color: var(--muted);
		max-width: none;
	}
	.mood-grid {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 16px;
		margin-top: 20px;
	}
	.mood-item,
	.mood-item :global(a) {
		width: 100%;
	}
	.today-rail {
		margin-top: 24px;
	}
	.note {
		margin-top: 48px;
		padding: 20px;
		border-radius: var(--r-card);
		background: var(--panel-tint);
	}
	.note p {
		font-size: var(--t-meta);
		color: var(--muted);
		max-width: none;
	}
	@media (max-width: 1279px) and (min-width: 1024px) {
		.genre-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.mood-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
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
		.search-entry {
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
		.search-entry:focus-within {
			border-color: var(--primary);
		}
		.search-entry input {
			flex: 1;
			height: 100%;
			border: 0;
			background: transparent;
			color: var(--ink);
			font: inherit;
			font-size: var(--t-meta);
			outline: none;
		}
		.section {
			margin-top: 32px;
		}
		.genre-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 12px;
			margin-top: 14px;
		}
		.tile-skeleton {
			height: 54px;
			border-radius: var(--r-pill);
		}
		.mood-head p {
			display: none;
		}
		.mood-grid {
			display: flex;
			flex-wrap: wrap;
			gap: 12px;
			margin-top: 14px;
		}
		.mood-item {
			flex: 0 0 calc(50% - 6px);
		}
		.today-rail {
			margin-top: 14px;
			margin-inline: calc(var(--page-pad) * -1);
			padding-inline: var(--page-pad);
			scroll-snap-type: none;
		}
		.note {
			display: none;
		}
	}
</style>
