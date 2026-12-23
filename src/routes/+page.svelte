<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { Anime, ScheduleEntry } from '../lib/types';
	import type { Loaded } from '../lib/api/settle';
	import { compactNumber, longDate, score, statusLabel } from '../lib/utils/format';
	import { t } from '../lib/i18n.svelte';
	import { trailerState } from '../lib/trailer.svelte';
	import SectionHeader from '../lib/components/SectionHeader.svelte';
	import AnimeCard from '../lib/components/AnimeCard.svelte';
	import SkeletonCard from '../lib/components/SkeletonCard.svelte';
	import Button from '../lib/components/Button.svelte';
	import ScorePill from '../lib/components/ScorePill.svelte';
	import PosterArt from '../lib/components/PosterArt.svelte';
	import StatePanel from '../lib/components/StatePanel.svelte';

	let {
		data
	}: {
		data: {
			feed: Promise<Loaded<[Anime[], Anime[], ScheduleEntry[]]>>;
			day: string;
		};
	} = $props();

	let now = new Date();
	let today = $derived(longDate(now));
	let todayShort = $derived(longDate(now, false));

	function heroMeta(anime: Anime) {
		return [
			anime.year,
			anime.episodes
				? `${anime.episodes} ${t(anime.episodes === 1 ? 'common.episode' : 'common.episodes')}`
				: null,
			anime.genres.slice(0, 2).map((g) => g.name).join(', ') || null,
			anime.studio ? `Studio ${anime.studio}` : null
		]
			.filter(Boolean)
			.join(' · ');
	}

	function heroStatus(anime: Anime) {
		if (anime.status === 'airing') return t('status.badgeAiring');
		if (anime.status === 'complete') return t('status.badgeComplete');
		if (anime.status === 'upcoming') return t('status.badgeUpcoming');
		return t('status.badgeFeatured');
	}

	function ranked(list: Anime[]) {
		return [...list].sort((a, b) => (b.score ?? 0) - (a.score ?? 0)).slice(0, 5);
	}

	async function sharePage() {
		if (navigator.share) {
			try {
				await navigator.share({ title: document.title, url: window.location.href });
				return;
			} catch {
			}
		}
		try {
			await navigator.clipboard.writeText(window.location.href);
		} catch {
		}
	}
</script>

<svelte:head>
	<title>{t('home.tab')}</title>
</svelte:head>

{#await data.feed}
	<div class="page">
		<div class="hero skeleton-hero" aria-hidden="true"></div>
		<div class="section">
			<SectionHeader title={t('home.trendingTitle')} sub={t('home.loadingTrend')} />
			<div class="rail rail-cards"><SkeletonCard count={5} /></div>
		</div>
	</div>
{:then result}
	{#if result.ok}
		{@const [season, top, schedule] = result.data}
		{@const hero = season[0] ?? top[0] ?? null}
		{@const ranks = ranked(top)}
		<div class="page">
			{#if hero}
				<section class="hero" aria-labelledby="hero-title">
					<span class="hero-motif m1" aria-hidden="true"></span>
					<span class="hero-motif m2" aria-hidden="true"></span>
					<div class="hero-copy">
						<span class="status"><span class="dot"></span>{heroStatus(hero)}</span>
						<h1 id="hero-title">{hero.title}</h1>
						<p class="hero-meta">
							<span class="meta-desktop">{heroMeta(hero)}</span>
							<span class="meta-mobile">
								{[
									hero.year,
									hero.episodes
										? `${hero.episodes} ${t(hero.episodes === 1 ? 'common.episode' : 'common.episodes')}`
										: null,
									hero.genres[0]?.name
								]
									.filter(Boolean)
									.join(' · ')}
							</span>
						</p>
						<p class="hero-synopsis">
							{hero.synopsis ?? t('common.synopsisMissing')}
						</p>
						<div class="hero-score">
							<div class="score-desktop">
								<ScorePill value={hero.score} />
								<span class="rank-note">
									{#if hero.rank}{t('common.rank', { rank: hero.rank })}{:else}{t('common.malMembers', { count: compactNumber(hero.members) })}{/if}
								</span>
							</div>
							<div class="score-mobile">
								<span class="mini-score">{score(hero.score)} / 10</span>
								<span class="mobile-note">
									{statusLabel(hero.status)}{hero.studio ? ` · ${hero.studio}` : ''}
								</span>
							</div>
						</div>
						<div class="actions desktop-actions">
							{#if hero.trailerId}
								<Button onclick={() => trailerState.open(hero)}>{t('common.watchTrailer')}</Button>
							{/if}
							<Button variant="ghost" href="/anime/{hero.id}">{t('common.detail')}</Button>
						</div>
					</div>
					<a class="hero-poster" href="/anime/{hero.id}" aria-label={t('common.animeDetail', { title: hero.title })}>
						{#if hero.poster}
							<img src={hero.poster} alt={hero.title} />
						{:else}
							<PosterArt anime={hero} initialSize={76} label={`${hero.title.split(/[:,]/)[0]} — ${hero.year ?? '—'}`} />
						{/if}
					</a>
				</section>

				<div class="actions mobile-actions">
					{#if hero.trailerId}
						<Button onclick={() => trailerState.open(hero)} block>{t('common.watchTrailer')}</Button>
					{/if}
					<button class="share" type="button" onclick={sharePage} aria-label={t('detail.share')}>
						<svg width="16" height="20" viewBox="0 0 14 18" aria-hidden="true">
							<path d="M7 12V1m0 0L3 5m4-4l4 4M1 10v6h12v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
						</svg>
					</button>
				</div>
			{/if}

			<section class="section">
				<SectionHeader
					title={t('home.trendingTitle')}
					sub={t('home.trendingSub')}
					subMobile=""
					href="/cari?order=popularity"
					linkLabel={t('common.viewAll')}
				/>
				<div class="rail rail-cards">
					{#each top.slice(0, 5) as anime (anime.id)}
						<AnimeCard {anime} />
					{/each}
				</div>
			</section>

			<section class="section">
				<SectionHeader
					title={t('home.todayTitle')}
					sub={t('home.todaySub', { date: today })}
					subMobile={t('home.todaySubMobile', { date: todayShort })}
					href="/jadwal"
					linkLabel={t('home.scheduleLink')}
				/>
				<div class="today-grid">
					<div class="panel schedule-panel">
						{#if schedule.length}
							{#each schedule as entry, index (entry.anime.id)}
								<a class="sched-row" href="/anime/{entry.anime.id}">
									<span class="time">{entry.airingAt ?? '—'}</span>
									<span class="thumb">
										{#if entry.anime.poster}
											<img src={entry.anime.poster} alt="" loading="lazy" />
										{:else}
											<PosterArt anime={entry.anime} initialSize={17} radius={8} />
										{/if}
									</span>
									<span class="info">
										<strong>{entry.anime.title}</strong>
										<small>{entry.episode ? t('schedule.episodeLabel', { number: entry.episode }) : t('common.newEpisode')} · {t('common.jst')}</small>
									</span>
									<span class="badge" class:gold={index === 0}>{index === 0 ? t('common.new') : t('common.newEpisode')}</span>
								</a>
							{/each}
						{:else}
							<p class="empty-line">{t('home.noSchedule')}</p>
						{/if}
					</div>

					<aside class="panel rank-panel" aria-labelledby="rank-title">
						<h2 id="rank-title">{t('home.rankTitle')}</h2>
						<ol>
							{#each ranks as anime, index (anime.id)}
								<li>
									<a href="/anime/{anime.id}">
										<span class="num">{index + 1}</span>
										<span class="thumb">
											{#if anime.poster}
												<img src={anime.poster} alt="" loading="lazy" />
											{:else}
												<PosterArt anime={anime} initialSize={17} radius={8} />
											{/if}
										</span>
										<span class="info">
											<strong>{anime.title}</strong>
											<small>{[anime.year, anime.genres[0]?.name].filter(Boolean).join(' · ')}</small>
										</span>
										<span class="score">{score(anime.score)}</span>
									</a>
								</li>
							{/each}
						</ol>
					</aside>
				</div>
			</section>

		</div>
	{:else}
		<div class="page">
			<div class="error-wrap">
				<StatePanel
					tone="error"
					title={t('home.errorTitle')}
					message={t('home.errorMessage', { error: result.error })}
					actionLabel={t('common.retry')}
					onaction={invalidateAll}
				/>
			</div>
		</div>
	{/if}
{/await}

<style>
	.hero {
		position: relative;
		display: flex;
		min-height: 400px;
		border: 1px solid var(--hero-border);
		border-radius: var(--r-panel);
		background: var(--hero-bg);
		overflow: hidden;
	}
	.hero-motif {
		display: none;
	}
	.hero-copy {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		width: min(760px, 72%);
		padding: 36px 40px;
		z-index: 1;
	}
	.status {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		height: 26px;
		padding-inline: 12px;
		border-radius: 12px;
		background: var(--primary-soft);
		color: var(--primary);
		font-size: var(--t-caption);
		font-weight: 800;
		letter-spacing: 0.02em;
	}
	.status .dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--primary);
	}
	h1 {
		margin-top: 14px;
		font-size: var(--t-display);
		max-width: 700px;
	}
	.hero-meta {
		margin-top: 10px;
		font-size: var(--t-body);
		color: var(--muted);
	}
	.hero-synopsis {
		margin-top: 14px;
		max-width: 620px;
		color: var(--hero-synopsis);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.hero-score {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 24px;
	}
	.score-desktop {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.score-mobile,
	.meta-mobile {
		display: none;
	}
	.rank-note {
		font-size: var(--t-meta);
		font-weight: 600;
		color: var(--muted);
	}
	.actions {
		display: flex;
		gap: 12px;
	}
	.desktop-actions {
		margin-top: 29px;
	}
	.desktop-actions :global(.btn) {
		min-width: 236px;
	}
	.mobile-actions {
		display: none;
	}
	.hero-poster {
		position: absolute;
		top: 28px;
		right: 40px;
		width: 296px;
		height: 344px;
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-alt);
	}
	.hero-poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.share {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 0 0 48px;
		width: 48px;
		height: 48px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface-alt);
		color: var(--ink);
	}
	.section {
		margin-top: 56px;
	}
	.rail-cards {
		margin-top: 24px;
	}
	.today-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 376px;
		gap: 20px;
		margin-top: 24px;
	}
	.panel {
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
	}
	.schedule-panel {
		padding: 8px 24px;
	}
	.sched-row {
		display: grid;
		grid-template-columns: 62px 38px minmax(0, 1fr) auto;
		align-items: center;
		gap: 18px;
		min-height: 64px;
		border-bottom: 1px solid var(--border);
		color: var(--ink);
		text-decoration: none;
	}
	.sched-row:last-child {
		border-bottom: 0;
	}
	.sched-row:hover {
		text-decoration: none;
	}
	.sched-row:hover strong {
		color: var(--primary);
	}
	.time {
		color: var(--primary);
		font-size: var(--t-body);
		font-weight: 800;
	}
	.thumb {
		position: relative;
		width: 38px;
		height: 46px;
		border-radius: 8px;
		overflow: hidden;
		background: var(--surface-alt);
	}
	.thumb img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.info {
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}
	.info strong {
		font-size: var(--t-body);
		font-weight: 700;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		transition: color var(--fast) var(--ease);
	}
	.info small {
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.badge {
		font-size: var(--t-meta);
		font-weight: 700;
		color: var(--muted);
		white-space: nowrap;
	}
	.badge.gold {
		color: var(--gold);
	}
	.empty-line {
		padding: 24px 0;
		color: var(--muted);
		font-size: var(--t-meta);
	}
	.rank-panel {
		padding: 20px 24px;
	}
	.rank-panel h2 {
		font-size: var(--t-section);
	}
	.rank-panel ol {
		list-style: none;
		margin: 10px 0 0;
		padding: 0;
	}
	.rank-panel li a {
		display: grid;
		grid-template-columns: 20px 38px minmax(0, 1fr) auto;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		color: var(--ink);
		text-decoration: none;
		border-top: 1px solid var(--border);
	}
	.rank-panel li:first-child a {
		border-top: 0;
	}
	.rank-panel li a:hover {
		text-decoration: none;
	}
	.rank-panel li a:hover strong {
		color: var(--primary);
	}
	.num {
		color: var(--muted);
		font-family: var(--font-display);
		font-size: var(--t-meta);
	}
	.rank-panel .score {
		color: var(--gold);
		font-family: var(--font-display);
		font-size: var(--t-body);
		font-weight: 700;
	}
	.error-wrap {
		max-width: 720px;
		padding-top: 48px;
	}
	.skeleton-hero {
		min-height: 400px;
		background: var(--surface);
		border-color: var(--border);
	}

	@media (max-width: 1279px) and (min-width: 1024px) {
		.hero-copy {
			width: 66%;
		}
		.hero-poster {
			right: 28px;
			width: 250px;
			height: 300px;
			top: 50px;
		}
	}

	@media (max-width: 1023px) {
		.page {
			padding-top: 0;
		}
		.hero {
			min-height: 300px;
			margin-inline: calc(var(--page-pad) * -1);
			border: 0;
			border-radius: 0;
			display: block;
		}
		.hero-motif {
			display: block;
			position: absolute;
			border-radius: 50%;
		}
		.m1 {
			width: 300px;
			height: 300px;
			top: -70px;
			right: -102px;
			background: var(--hero-motif);
		}
		.m2 {
			width: 180px;
			height: 180px;
			top: 20px;
			right: -40px;
			background: var(--hero-motif-2);
		}
		.hero-copy {
			width: 100%;
			padding: 120px 20px 20px;
		}
		h1 {
			margin-top: 10px;
			font-size: 27px;
			line-height: 1.2;
			max-width: 350px;
		}
		.hero-meta {
			margin-top: 2px;
			font-size: var(--t-meta);
			font-weight: 600;
			color: var(--hero-muted);
		}
		.meta-desktop {
			display: none;
		}
		.meta-mobile {
			display: inline;
		}
		.hero-synopsis {
			display: none;
		}
		.hero-score {
			margin-top: 8px;
			gap: 10px;
		}
		.score-desktop {
			display: none;
		}
		.score-mobile {
			display: flex;
			align-items: center;
			gap: 10px;
		}
		.mini-score {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			min-width: 74px;
			height: 24px;
			padding-inline: 10px;
			border-radius: 8px;
			background: var(--gold);
			color: var(--on-gold);
			font-size: var(--t-caption);
			font-weight: 800;
		}
		.mobile-note {
			font-size: var(--t-caption);
			font-weight: 600;
			color: var(--hero-dim);
		}
		.hero-score :global(.score-pill) {
			height: 24px;
			font-size: var(--t-caption);
			padding-inline: 10px;
		}
		.rank-note {
			font-size: var(--t-caption);
			color: var(--hero-dim);
		}
		.hero-poster {
			display: none;
		}
		.desktop-actions {
			display: none;
		}
		.mobile-actions {
			display: flex;
			margin-top: 16px;
			padding-inline: 20px;
		}
		.mobile-actions :global(.btn) {
			flex: 1;
		}
		.section {
			margin-top: 36px;
		}
		.rail-cards {
			margin-top: 16px;
		}
		.today-grid {
			grid-template-columns: 1fr;
			gap: 16px;
			margin-top: 14px;
		}
		.schedule-panel {
			padding: 4px 16px;
		}
		.sched-row {
			grid-template-columns: 58px 38px minmax(0, 1fr);
			gap: 12px;
			min-height: 64px;
		}
		.time {
			font-size: var(--t-body);
		}
		.info strong {
			font-size: var(--t-body);
		}
		.badge {
			display: none;
		}
		.rank-panel {
			display: none;
		}
	}
</style>
