<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { ScheduleEntry } from '../../lib/types';
	import type { Loaded } from '../../lib/api/settle';
	import { longDate } from '../../lib/utils/format';
	import { t, weekdayShort } from '../../lib/i18n.svelte';
	import PosterArt from '../../lib/components/PosterArt.svelte';
	import StatePanel from '../../lib/components/StatePanel.svelte';

	type WeekDay = { key: string; dayNumber: number; iso: string };

	let {
		data
	}: {
		data: {
			feed: Promise<Loaded<ScheduleEntry[]>[]>;
			day: string;
			todayIndex: number;
			week: WeekDay[];
			tomorrowIndex: number;
		};
	} = $props();

	function sortEntries(entries: ScheduleEntry[]) {
		return entries
			.filter((entry) => entry.anime.status === 'airing' || entry.anime.status === 'unknown')
			.sort((a, b) => (a.airingAt ?? '99:99').localeCompare(b.airingAt ?? '99:99'));
	}

	function dateOf(day: WeekDay) {
		return new Date(day.iso);
	}
</script>

<svelte:head>
	<title>{t('schedule.tab')}</title>
</svelte:head>

{#await data.feed}
	<div class="page">
		<div class="head">
			<h1>{t('schedule.title')}</h1>
			<p>{t('schedule.loading')}</p>
		</div>
		<div class="board">
			{#each data.week as day (day.key)}
				<div class="column">
					<div class="day-head">
						<span class="day-label">{weekdayShort(day.key)}</span>
						<span class="day-pill">{day.dayNumber}</span>
					</div>
					{#each Array(2) as _, i (i)}
						<div class="slot-skeleton"></div>
					{/each}
				</div>
			{/each}
		</div>
	</div>
{:then results}
	{@const okEntries = results.flatMap((r) => (r.ok ? r.data : []))}
	{@const total = okEntries.length}
	{@const selectedIndex = Math.max(0, data.week.findIndex((d) => d.key === data.day))}
	{@const selectedDay = data.week[selectedIndex]}
	{@const selectedResult = results[selectedIndex]}
	{@const selectedEntries = selectedResult?.ok ? sortEntries(selectedResult.data) : []}
	{@const tomorrowDay = data.week[data.tomorrowIndex]}
	{@const tomorrowResult = results[data.tomorrowIndex]}
	{@const tomorrowEntries = tomorrowResult?.ok ? sortEntries(tomorrowResult.data).slice(0, 3) : []}

	<div class="page">
		<div class="head">
			<h1>{t('schedule.title')}</h1>
			<p>{t('schedule.sub', { count: total })}</p>
		</div>

		<p class="tz-note">{t('schedule.tzDesktop')}</p>

		<div class="mobile-only">
			<nav class="day-strip" aria-label={t('schedule.selectDay')}>
				{#each data.week as day, index (day.key)}
					<a
						class="day-tab"
						class:active={day.key === data.day}
						href="?hari={day.key}"
						aria-current={day.key === data.day ? 'page' : undefined}
					>
						<span class="d">{weekdayShort(day.key)}</span>
						<span class="n">{day.dayNumber}</span>
					</a>
				{/each}
			</nav>

			<div class="mobile-day-head">
				<h2>{longDate(dateOf(selectedDay), false)}</h2>
				<span>{t('schedule.count', { count: selectedEntries.length })}</span>
			</div>

			{#if selectedResult && !selectedResult.ok}
				<StatePanel
					tone="error"
					title={t('schedule.dayError')}
					message={selectedResult.error}
					actionLabel={t('common.retry')}
					onaction={invalidateAll}
				/>
			{:else if selectedEntries.length}
				<div class="slot-card">
					{#each selectedEntries as entry (entry.anime.id)}
						<a class="mrow" href="/anime/{entry.anime.id}">
							<span class="mtime">{entry.airingAt ?? '—'}</span>
							<span class="mthumb">
								{#if entry.anime.poster}
									<img src={entry.anime.poster} alt="" loading="lazy" />
								{:else}
									<PosterArt anime={entry.anime} initialSize={17} radius={8} />
								{/if}
							</span>
							<span class="minfo">
								<strong>{entry.anime.title}</strong>
								<small>{t('schedule.episodeNew')}</small>
							</span>
						</a>
					{/each}
				</div>
			{:else}
				<StatePanel title={t('schedule.noTitlesToday')} message={t('schedule.noTitlesTodayMessage')} />
			{/if}

			<p class="tz-small">{t('schedule.tzMobile')}</p>

			<h2 class="tomorrow-head">{t('schedule.tomorrow', { date: longDate(dateOf(tomorrowDay), false) })}</h2>
			{#if tomorrowEntries.length}
				<div class="slot-card tomorrow">
					{#each tomorrowEntries as entry (entry.anime.id)}
						<a class="mrow" href="/anime/{entry.anime.id}">
							<span class="mtime">{entry.airingAt ?? '—'}</span>
							<span class="mthumb">
								{#if entry.anime.poster}
									<img src={entry.anime.poster} alt="" loading="lazy" />
								{:else}
									<PosterArt anime={entry.anime} initialSize={17} radius={8} />
								{/if}
							</span>
							<span class="minfo">
								<strong>{entry.anime.title}</strong>
								<small>{t('schedule.episodeNew')}</small>
							</span>
						</a>
					{/each}
				</div>
			{:else}
				<p class="empty">{t('schedule.noTomorrow')}</p>
			{/if}
		</div>

		<div class="board desktop-only">
			{#each data.week as day, index (day.key)}
				{@const dayResult = results[index]}
				{@const entries = dayResult?.ok ? sortEntries(dayResult.data) : []}
				<div class="column" class:today={index === data.todayIndex} class:selected={day.key === data.day}>
					{#if index === data.todayIndex}<span class="today-bar"></span>{/if}
					<a class="day-head" href="?hari={day.key}">
						<span class="day-label">{weekdayShort(day.key)}</span>
						<span class="day-pill">{day.dayNumber}</span>
						<span class="day-count" class:active={index === data.todayIndex}>{t('schedule.count', { count: entries.length })}</span>
					</a>
					{#if dayResult?.ok}
						{#each entries as entry (entry.anime.id)}
							<a class="slot" href="/anime/{entry.anime.id}">
								<span class="slot-top">
									<span class="s-thumb">
										{#if entry.anime.poster}
											<img src={entry.anime.poster} alt="" loading="lazy" />
										{:else}
											<PosterArt anime={entry.anime} initialSize={15} radius={8} />
										{/if}
									</span>
									<span class="s-time">{entry.airingAt ?? '—'}</span>
								</span>
								<strong>{entry.anime.title}</strong>
								<small>{t('schedule.episodeNew')}</small>
							</a>
						{/each}
					{:else}
						<p class="col-error">{t('schedule.columnError')}</p>
					{/if}
				</div>
			{/each}
		</div>
	</div>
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
	.tz-note {
		display: inline-flex;
		align-items: center;
		margin-top: 20px;
		padding: 8px 16px;
		border-radius: 12px;
		background: var(--panel-tint);
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.mobile-only {
		display: none;
	}
	.board {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 12px;
		margin-top: 8px;
		align-items: start;
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 10px;
		position: relative;
		padding-top: 14px;
	}
	.today-bar {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 3px;
		border-radius: 4px;
		background: var(--primary);
	}
	.day-head {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--ink);
		text-decoration: none;
	}
	.day-head:hover {
		text-decoration: none;
	}
	.day-label {
		font-size: 15px;
		font-weight: 700;
	}
	.today .day-label {
		color: var(--primary);
	}
	.day-pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 60px;
		height: 22px;
		padding-inline: 10px;
		border-radius: 12px;
		background: var(--pill-bg);
		color: var(--muted);
		font-size: var(--t-caption);
		font-weight: 700;
	}
	.today .day-pill {
		background: var(--primary-soft);
		color: var(--primary);
	}
	.slot {
		display: flex;
		flex-direction: column;
		min-height: 104px;
		padding: 10px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface);
		color: var(--ink);
		text-decoration: none;
		transition: background-color var(--fast) var(--ease);
	}
	.slot:hover {
		background: var(--surface-alt);
		text-decoration: none;
	}
	.slot-top {
		display: flex;
		align-items: flex-start;
		gap: 8px;
		margin-bottom: 8px;
	}
	.s-thumb {
		position: relative;
		width: 30px;
		height: 38px;
		border-radius: 8px;
		overflow: hidden;
		background: var(--surface-alt);
		flex: 0 0 auto;
	}
	.s-thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.s-time {
		color: var(--primary);
		font-size: var(--t-caption);
		font-weight: 800;
	}
	.slot strong {
		font-size: var(--t-meta);
		font-weight: 700;
		line-height: 1.25;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.slot small {
		margin-top: 4px;
		font-size: var(--t-caption);
		color: var(--dim);
	}
	.day-count {
		font-size: var(--t-caption);
		color: var(--muted);
		padding-left: 2px;
	}
	.today .day-count {
		color: var(--primary);
	}
	.col-error {
		font-size: var(--t-caption);
		color: var(--danger);
	}
	.slot-skeleton {
		height: 104px;
		border-radius: 12px;
		background: var(--surface);
		border: 1px solid var(--border);
	}
	.day-strip {
		display: flex;
		gap: 6px;
		margin-top: 8px;
	}
	.day-tab {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex: 1;
		min-width: 0;
		height: 54px;
		border-radius: 12px;
		background: var(--pill-bg);
		color: var(--ink);
		text-decoration: none;
	}
	.day-tab:hover {
		text-decoration: none;
	}
	.day-tab .d {
		font-size: var(--t-caption);
		font-weight: 700;
		color: var(--dim);
		line-height: 16px;
	}
	.day-tab .n {
		font-family: var(--font-display);
		font-size: 15px;
		font-weight: 700;
		line-height: 19px;
		margin-top: 3px;
	}
	.day-tab.active {
		background: var(--primary-soft);
	}
	.day-tab.active .d,
	.day-tab.active .n {
		color: var(--primary);
	}
	.mobile-day-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin-top: 24px;
	}
	.mobile-day-head h2 {
		font-size: var(--t-section);
	}
	.mobile-day-head span {
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.slot-card {
		margin-top: 14px;
		padding: 4px 16px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
	}
	.mrow {
		display: grid;
		grid-template-columns: 58px 38px minmax(0, 1fr);
		align-items: center;
		gap: 12px;
		min-height: 64px;
		border-bottom: 1px solid var(--border);
		color: var(--ink);
		text-decoration: none;
	}
	.mrow:last-child {
		border-bottom: 0;
	}
	.mrow:hover {
		text-decoration: none;
	}
	.mrow:hover strong {
		color: var(--primary);
	}
	.mtime {
		color: var(--primary);
		font-size: var(--t-body);
		font-weight: 800;
	}
	.mthumb {
		position: relative;
		width: 38px;
		height: 50px;
		border-radius: 8px;
		overflow: hidden;
		background: var(--surface-alt);
	}
	.mthumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.minfo {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.minfo strong {
		font-size: var(--t-body);
		font-weight: 700;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.minfo small {
		font-size: var(--t-caption);
		color: var(--muted);
	}
	.tz-small {
		margin-top: 14px;
		font-size: var(--t-caption);
		color: var(--dim);
	}
	.tomorrow-head {
		margin-top: 28px;
		font-size: var(--t-section);
	}
	.tomorrow {
		background: var(--surface);
	}
	.empty {
		margin-top: 12px;
		font-size: var(--t-meta);
		color: var(--muted);
	}
	@media (max-width: 1023px) {
		.head {
			padding-top: 8px;
			gap: 6px;
		}
		.head h1 {
			font-size: var(--t-title-sm);
		}
		.tz-note,
		.desktop-only {
			display: none;
		}
		.mobile-only {
			display: block;
		}
	}
</style>
