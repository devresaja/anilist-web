<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import type { Anime } from '../../../lib/types';
	import type { AnimeBundle } from '../../../lib/api/anime';
	import type { Loaded } from '../../../lib/api/settle';
	import { compactNumber, episodeCount, score, shortDate, statusLabel } from '../../../lib/utils/format';
	import { posterTone } from '../../../lib/api/anime';
	import { t } from '../../../lib/i18n.svelte';
	import { trailerState } from '../../../lib/trailer.svelte';
	import MobileHeader from '../../../lib/components/MobileHeader.svelte';
	import Button from '../../../lib/components/Button.svelte';
	import PosterArt from '../../../lib/components/PosterArt.svelte';
	import Chip from '../../../lib/components/Chip.svelte';
	import AnimeCard from '../../../lib/components/AnimeCard.svelte';
	import AnimeCardCompact from '../../../lib/components/AnimeCardCompact.svelte';
	import StatePanel from '../../../lib/components/StatePanel.svelte';

	let { data }: { data: { bundle: Promise<Loaded<AnimeBundle>> } } = $props();

	let synopsisOpen = $state(false);

	let galleryDialogEl = $state<HTMLDialogElement | null>(null);
	let galleryItem = $state<{
		label: string;
		src: string | null;
		alt: string;
		caption: string;
		tone: string | null;
	} | null>(null);
	let galleryTrigger = $state<HTMLElement | null>(null);

	$effect(() => {
		const el = galleryDialogEl;
		if (!el) return;
		if (galleryItem && !el.open) el.showModal();
		if (!galleryItem && el.open) el.close();
	});

	function openGallery(
		trigger: HTMLElement,
		label: string,
		src: string | null,
		alt: string,
		caption: string,
		tone: string | null = null
	) {
		galleryTrigger = trigger;
		galleryItem = { label, src, alt, caption, tone };
	}

	function handleGalleryClose() {
		const trigger = galleryTrigger;
		galleryItem = null;
		trigger?.focus();
	}

	function handleGalleryBackdropClick(event: MouseEvent) {
		if (event.target === event.currentTarget) galleryDialogEl?.close();
	}

	function seasonLabel(anime: Anime) {
		if (!anime.season && !anime.year) return '—';
		const season = anime.season ? anime.season.charAt(0).toUpperCase() + anime.season.slice(1) : '';
		return [season, anime.year].filter(Boolean).join(' ');
	}

	function roleLabel(role: string) {
		if (role === 'Main') return t('detail.roleMain');
		if (role === 'Supporting') return t('detail.roleSupporting');
		return role || t('detail.roleUnknown');
	}

	function factsOf(anime: Anime) {
		return [
			{ k: t('detail.factStudio'), v: anime.studio ?? t('detail.factUnknown') },
			{ k: t('detail.factSource'), v: anime.source ?? t('detail.factUnknown') },
			{ k: t('detail.factRating'), v: anime.rating ?? t('detail.factUnknown') },
			{ k: t('detail.factDuration'), v: anime.duration ?? t('detail.factUnknown') },
			{ k: t('detail.factSeason'), v: seasonLabel(anime) },
			{ k: t('detail.factStatus'), v: statusLabel(anime.status) },
			{
				k: t('detail.factAired'),
				v:
					anime.airedFrom || anime.airedTo
						? `${shortDate(anime.airedFrom)} – ${shortDate(anime.airedTo)}`
						: t('detail.factUnknown')
			},
			{ k: t('detail.factScore'), v: score(anime.score) }
		];
	}

	function statusNote(anime: Anime) {
		if (anime.status === 'airing') return t('status.airingWeekly');
		if (anime.status === 'upcoming') return t('status.notStarted');
		if (anime.status === 'complete') return t('status.finishedNotWeekly');
		return t('status.unknown');
	}

	function posterLabel(anime: Anime) {
		return `${anime.title.split(/[:,]/)[0]} — ${anime.year ?? '—'}`;
	}

	function malUrl(anime: Anime) {
		return `https://myanimelist.net/anime/${anime.id}`;
	}
</script>

<svelte:head>
	<title>{t('detail.tab')}</title>
</svelte:head>

<MobileHeader back="/" title={t('header.detail')} share />

{#await data.bundle}
	<div class="page">
		<div class="band-skeleton"></div>
		<div class="body-skeleton">
			<div class="block"></div>
			<div class="block"></div>
			<div class="block short"></div>
		</div>
	</div>
{:then result}
	{#if result.ok}
		{@const bundle = result.data}
		{@const anime = bundle.anime}
		{@const facts = factsOf(anime)}
		<section class="hero-band" aria-labelledby="anime-title">
			<span class="bands-motif m1" aria-hidden="true"></span>
			<span class="bands-motif m2" aria-hidden="true"></span>
			<div class="band-inner">
				<div class="hero-poster">
					{#if anime.poster}
						<img src={anime.poster} alt={anime.title} />
					{:else}
						<PosterArt anime={anime} initialSize={64} label={posterLabel(anime)} labelMobile={anime.year ? String(anime.year) : null} />
					{/if}
				</div>

				<div class="band-info">
					<h1 id="anime-title">{anime.title}</h1>
					{#if anime.titleJapanese || anime.titleEnglish}
						<p class="jp">
							{[anime.titleJapanese, anime.titleEnglish && anime.titleEnglish !== anime.title ? anime.titleEnglish : null]
								.filter(Boolean)
								.join(' · ')}
						</p>
					{/if}

					<div class="score-line">
						<span class="score-badge">{score(anime.score)} / 10</span>
						<span class="rank">
							<span class="rank-long">
								{#if anime.rank}{t('detail.rank', { rank: anime.rank })}{:else}{t('common.malMembers', { count: compactNumber(anime.members) })}{/if}{#if anime.rank && anime.members} · {t('common.malMembers', { count: compactNumber(anime.members) })}{/if}
							</span>
							<span class="rank-short">{anime.rank ? `#${anime.rank} MAL` : 'MAL'}</span>
						</span>
					</div>

					<p class="syn-hero">{anime.synopsis ?? t('detail.noSynopsis')}</p>

					<p class="facts-line">
						{episodeCount(anime.episodes)} · {anime.studio ?? t('common.studioUnknown')} · {seasonLabel(anime)} · {statusLabel(anime.status)}
					</p>

					<p class="status-note"><span class="dot" aria-hidden="true"></span>{statusNote(anime)}</p>

					<div class="band-actions">
						{#if anime.trailerId}
							<Button onclick={() => trailerState.open(anime)}>{t('common.watchTrailer')}</Button>
						{/if}
						<Button variant="ghost" href={malUrl(anime)} external>{t('common.openMal')}</Button>
					</div>
				</div>

				<div class="m-band-meta">
					<p>{episodeCount(anime.episodes)} · {anime.studio ?? t('common.studioUnknown')}</p>
					<p>{statusLabel(anime.status)} · {seasonLabel(anime)}</p>
				</div>
			</div>
		</section>

		<div class="mobile-body">
			<div class="m-genres">
				{#each anime.genres as genre (genre.id)}
					<Chip label={genre.name} active href="/cari?genres={genre.id}" />
				{/each}
			</div>

			{#if anime.trailerId}
				<Button block onclick={() => trailerState.open(anime)}>{t('common.watchTrailer')}</Button>
			{/if}

			<section class="m-section">
				<h2>{t('detail.synopsis')}</h2>
				<p class="m-synopsis" class:open={synopsisOpen}>
					{anime.synopsis ?? t('detail.noSynopsis')}
				</p>
				{#if (anime.synopsis?.length ?? 0) > 220}
					<button class="more" type="button" onclick={() => (synopsisOpen = !synopsisOpen)} aria-expanded={synopsisOpen}>
						{synopsisOpen ? t('detail.less') : t('detail.more')}
					</button>
				{/if}
			</section>

			<section class="m-section">
				<h2>{t('detail.information')}</h2>
				<div class="fact-card">
					{#each facts.slice(0, 6) as fact (fact.k)}
						<div class="fact">
							<span>{fact.k}</span>
							<strong>{fact.v}</strong>
						</div>
					{/each}
				</div>
			</section>

			<section class="m-section">
				<h2>{t('detail.characters')}</h2>
				{#if bundle.characters.length}
					<div class="char-row">
						{#each bundle.characters.slice(0, 5) as character (character.id)}
							<div class="char">
								<div class="avatar" style="--tone: var(--poster-{posterTone(character)})">
									{#if character.image}
										<img src={character.image} alt={character.name} loading="lazy" />
									{:else}
										<span>{character.name.charAt(0)}</span>
									{/if}
								</div>
								<strong>{character.name}</strong>
								<small>{roleLabel(character.role)}</small>
							</div>
						{/each}
					</div>
				{:else}
					<p class="muted-line">{t('detail.noCharacters')}</p>
				{/if}
			</section>

			<section class="m-section">
				<h2>{t('detail.episodes')}</h2>
				{#if bundle.episodes.length}
					<div class="ep-card">
						{#each bundle.episodes.slice(0, 4) as episode (episode.number)}
							<a
								class="ep-row"
								href="https://myanimelist.net/anime/{anime.id}/episode/{episode.number}"
								target="_blank"
								rel="noreferrer"
								title={t('detail.episodeNote')}
							>
								<span class="enum">E{episode.number}</span>
								<span class="einfo">
									<strong>{episode.title ?? t('detail.untitledEpisode')}</strong>
									<small>{shortDate(episode.aired)} · {t('common.jst')}</small>
								</span>
							</a>
						{/each}
					</div>
				{:else}
					<p class="muted-line">{t('detail.noEpisodesShort')}</p>
				{/if}
			</section>

			{#if bundle.recommendations.length}
				<section class="m-section">
					<h2>{t('detail.tryThese')}</h2>
					<div class="rail m-recs">
						{#each bundle.recommendations.slice(0, 6) as rec (rec.id)}
							<AnimeCardCompact anime={rec} />
						{/each}
					</div>
				</section>
			{/if}
		</div>

		<div class="page detail-body">
			<div class="main-col">
				<section>
					<h2>{t('detail.synopsis')}</h2>
					{#if anime.synopsis}
						{#each anime.synopsis.split(/\n{2,}/) as paragraph, index (index)}
							<p>{paragraph}</p>
						{/each}
					{:else}
						<p class="muted-line">{t('detail.noSynopsis')}</p>
					{/if}
				</section>

				<section class="block">
					<h2>{t('detail.episodes')}</h2>
					<p class="sub">{t('detail.episodeSub')}</p>
					{#if bundle.episodes.length}
						<div class="ep-panel">
							{#each bundle.episodes.slice(0, 6) as episode (episode.number)}
								<a
									class="ep-line"
									href="https://myanimelist.net/anime/{anime.id}/episode/{episode.number}"
									target="_blank"
									rel="noreferrer"
									title={t('detail.episodeNote')}
								>
									<span class="enum">E{episode.number}</span>
									<span class="einfo">
										<strong>{episode.title ?? t('detail.untitledEpisode')}</strong>
										<small>{shortDate(episode.aired)} · {t('common.jst')}</small>
									</span>
									<span class="ep-link">{t('detail.readNote')}</span>
								</a>
							{/each}
						</div>
					{:else}
						<p class="empty-note">{t('detail.noEpisodes')}</p>
					{/if}
				</section>

				<section class="block">
					<h2>{t('detail.characters')}</h2>
					<p class="sub">{t('detail.characterSub')}</p>
					{#if bundle.characters.length}
						<div class="char-row">
							{#each bundle.characters.slice(0, 5) as character (character.id)}
								<div class="char">
									<div class="avatar" style="--tone: var(--poster-{posterTone(character)})">
										{#if character.image}
											<img src={character.image} alt={character.name} loading="lazy" />
										{:else}
											<span>{character.name.charAt(0)}</span>
										{/if}
									</div>
									<strong>{character.name}</strong>
									<small>{roleLabel(character.role)}</small>
								</div>
							{/each}
						</div>
					{:else}
						<p class="muted-line">{t('detail.noCharacters')}</p>
					{/if}
				</section>

				{#if bundle.recommendations.length}
					<section class="block">
						<h2>{t('detail.recommendations')}</h2>
						<div class="rec-row">
							{#each bundle.recommendations.slice(0, 3) as rec (rec.id)}
								<AnimeCard anime={rec} />
							{/each}
						</div>
					</section>
				{/if}

				<section class="block">
					<h2>{t('detail.gallery')}</h2>
					<div class="gallery">
						{#if bundle.pictures.length}
							{#each bundle.pictures.slice(0, 3) as picture, index (picture)}
								<button
									class="still"
									type="button"
									onclick={(event) =>
										openGallery(
											event.currentTarget,
											t('detail.galleryLabel', { index: index + 1 }),
											picture,
											t('detail.galleryAlt', { index: index + 1, title: anime.title }),
											anime.title
										)}
									aria-label={t('detail.galleryOpen', { index: index + 1, title: anime.title })}
								>
									<img src={picture} alt={t('detail.galleryAlt', { index: index + 1, title: anime.title })} loading="lazy" />
									<span class="still-label">{t('detail.galleryLabel', { index: index + 1 })}</span>
								</button>
							{/each}
						{:else}
							{#each [1, 2, 3] as n (n)}
								<button
									class="still"
									type="button"
									style="--tone: var(--poster-{posterTone({ id: anime.id + n })})"
									onclick={(event) =>
										openGallery(
											event.currentTarget,
											t('detail.galleryLabel', { index: n }),
											null,
											t('detail.galleryAlt', { index: n, title: anime.title }),
											anime.title,
											`var(--poster-${posterTone({ id: anime.id + n })})`
										)}
									aria-label={t('detail.galleryView', { index: n, title: anime.title })}
								>
									<span class="still-motif" aria-hidden="true"></span>
									<span class="still-label">{t('detail.galleryLabel', { index: n })}</span>
								</button>
							{/each}
						{/if}
					</div>
					{#if !bundle.pictures.length}
						<p class="gallery-note">{t('detail.galleryEmpty')}</p>
					{/if}
				</section>
			</div>

			<aside class="side-col">
				<section class="side-card">
					<h2>{t('detail.information')}</h2>
					<div class="fact-grid">
						{#each facts as fact (fact.k)}
							<div class="fact">
								<span>{fact.k}</span>
								<strong>{fact.v}</strong>
							</div>
						{/each}
					</div>
				</section>

				<section class="side-genres">
					<h2>{t('detail.genre')}</h2>
					<div class="chips">
						{#each anime.genres as genre (genre.id)}
							<Chip label={genre.name} active href="/cari?genres={genre.id}" />
						{/each}
					</div>
				</section>
			</aside>
		</div>
	{:else}
		<div class="page">
			<div class="error-wrap">
				<StatePanel
					tone="error"
					title={t('detail.errorTitle')}
					message={result.error}
					actionLabel={t('common.retry')}
					onaction={invalidateAll}
				/>
				<p class="back"><a href="/cari">{t('detail.backToSearch')}</a></p>
			</div>
		</div>
	{/if}
{/await}

<dialog
	bind:this={galleryDialogEl}
	onclose={handleGalleryClose}
	onclick={handleGalleryBackdropClick}
	aria-labelledby="gallery-title"
>
	{#if galleryItem}
		<div class="lightbox-head">
			<div>
				<h2 id="gallery-title">{galleryItem.label}</h2>
				<p>{galleryItem.caption}</p>
			</div>
			<button
				class="lightbox-close"
				type="button"
				onclick={() => galleryDialogEl?.close()}
				aria-label={t('detail.galleryClose')}
			>
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
				</svg>
			</button>
		</div>
		<div class="lightbox-frame">
			{#if galleryItem.src}
				<img src={galleryItem.src} alt={galleryItem.alt} />
			{:else}
				<div
					class="lightbox-still"
					style={galleryItem.tone ? `--tone: ${galleryItem.tone}` : undefined}
					role="img"
					aria-label={galleryItem.alt}
				>
					<span class="still-motif" aria-hidden="true"></span>
					<span class="still-label">{galleryItem.label}</span>
				</div>
			{/if}
		</div>
	{/if}
</dialog>

<style>
	.hero-band {
		position: relative;
		width: 100%;
		background: var(--hero-bg-alt);
		overflow: hidden;
	}
	.bands-motif {
		position: absolute;
		border-radius: 50%;
	}
	.m1 {
		width: 540px;
		height: 540px;
		top: -150px;
		right: -150px;
		background: var(--hero-motif);
	}
	.m2 {
		width: 290px;
		height: 290px;
		top: -30px;
		right: 60px;
		background: var(--hero-motif-2);
	}
	.band-inner {
		position: relative;
		display: flex;
		align-items: flex-start;
		gap: 36px;
		width: min(var(--content), calc(100% - 64px));
		margin-inline: auto;
		padding-block: 40px;
		z-index: 1;
	}
	.hero-poster {
		position: relative;
		flex: 0 0 236px;
		width: 236px;
		height: 330px;
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-alt);
	}
	.hero-poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.band-info {
		flex: 1;
		min-width: 0;
	}
	.band-info h1 {
		font-size: var(--t-display);
		max-width: 760px;
	}
	.jp {
		margin-top: 8px;
		font-size: var(--t-body);
		color: var(--hero-dim);
	}
	.score-line {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 14px;
	}
	.score-badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 120px;
		height: 32px;
		border-radius: 8px;
		background: var(--gold);
		color: var(--on-gold);
		font-size: var(--t-meta);
		font-weight: 800;
	}
	.rank {
		font-size: var(--t-meta);
		font-weight: 600;
		color: var(--hero-chip-ink);
	}
	.rank-short {
		display: none;
	}
	.syn-hero {
		margin-top: 18px;
		max-width: 860px;
		color: var(--hero-copy);
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	.facts-line {
		margin-top: 22px;
		font-size: var(--t-meta);
		font-weight: 600;
		color: var(--hero-muted);
	}
	.status-note {
		display: flex;
		align-items: center;
		gap: 8px;
		margin-top: 16px;
		font-size: var(--t-meta);
		color: var(--hero-dim);
	}
	.status-note .dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--primary);
	}
	.band-actions {
		display: flex;
		gap: 16px;
		margin-top: 18px;
	}
	.band-actions :global(.btn) {
		min-width: 236px;
	}
	.m-band-meta {
		display: none;
	}
	.mobile-body {
		display: none;
	}
	.detail-body {
		display: grid;
		grid-template-columns: minmax(0, 840px) 376px;
		justify-content: space-between;
		gap: 24px;
		padding-top: 56px;
	}
	.main-col {
		min-width: 0;
	}
	.main-col section h2,
	.side-card h2,
	.side-genres h2 {
		font-size: var(--t-section);
	}
	.main-col section > p {
		margin-top: 12px;
		font-size: var(--t-body);
		color: var(--muted);
		line-height: 1.65;
		max-width: 70ch;
	}
	.block {
		margin-top: 48px;
	}
	.sub {
		font-size: var(--t-meta) !important;
		color: var(--muted);
		margin-top: 10px !important;
	}
	.ep-panel {
		margin-top: 18px;
		padding: 4px 16px;
		border: 1px solid var(--border);
		border-radius: var(--r-panel);
		background: var(--surface);
	}
	.ep-line {
		display: grid;
		grid-template-columns: 52px minmax(0, 1fr) 110px;
		align-items: center;
		gap: 8px;
		min-height: 54px;
		border-bottom: 1px solid var(--border);
		color: var(--ink);
		text-decoration: none;
	}
	.ep-line:last-child {
		border-bottom: 0;
	}
	.ep-line:hover {
		text-decoration: none;
	}
	.ep-line:hover strong {
		color: var(--primary);
	}
	.enum {
		color: var(--primary);
		font-size: var(--t-meta);
		font-weight: 800;
	}
	.einfo {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}
	.einfo strong {
		font-size: var(--t-body);
		font-weight: 700;
	}
	.einfo small {
		font-size: var(--t-caption);
		color: var(--muted);
	}
	.ep-link {
		text-align: right;
		font-size: var(--t-meta);
		font-weight: 700;
		color: var(--primary);
	}
	.char-row {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0;
		margin-top: 20px;
	}
	.char {
		display: flex;
		flex-direction: column;
	}
	.avatar {
		position: relative;
		width: 88px;
		height: 88px;
		border-radius: 50%;
		overflow: hidden;
		background: var(--tone);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.avatar span {
		font-family: var(--font-display);
		font-size: 32px;
		font-weight: 600;
		color: var(--on-poster);
	}
	.char strong {
		margin-top: 10px;
		font-size: var(--t-body);
	}
	.char small {
		margin-top: 2px;
		font-size: var(--t-caption);
		color: var(--muted);
	}
	.rec-row {
		display: flex;
		gap: 24px;
		margin-top: 20px;
	}
	.gallery {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 20px;
		margin-top: 20px;
	}
	.still {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 16 / 8;
		border-radius: 12px;
		overflow: hidden;
		background: var(--tone, var(--surface-alt));
		text-align: left;
	}
	.still img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.still-motif {
		position: absolute;
		width: 120px;
		height: 120px;
		right: 18px;
		top: 18px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.14);
	}
	.still-label {
		position: absolute;
		left: 12px;
		bottom: 10px;
		font-size: var(--t-caption);
		font-weight: 600;
		color: var(--on-poster);
	}
	.gallery-note {
		margin-top: 10px;
		font-size: var(--t-caption) !important;
		color: var(--dim) !important;
	}
	dialog {
		width: min(900px, calc(100vw - 32px));
		padding: 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-panel);
		background: var(--surface);
		color: var(--ink);
		box-shadow: 0 24px 80px rgba(0, 0, 0, 0.55);
	}
	dialog::backdrop {
		background: rgba(5, 6, 7, 0.78);
		backdrop-filter: blur(4px);
	}
	.lightbox-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 14px;
	}
	.lightbox-head h2 {
		font-size: var(--t-section);
	}
	.lightbox-head p {
		font-size: var(--t-meta);
		color: var(--muted);
		margin-top: 2px;
	}
	.lightbox-close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 0 0 auto;
		width: 44px;
		height: 44px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface-alt);
		color: var(--ink);
	}
	.lightbox-close:hover {
		background: var(--surface-high);
	}
	.lightbox-frame {
		border-radius: 12px;
		overflow: hidden;
		background: var(--bg);
	}
	.lightbox-frame img {
		width: 100%;
		max-height: calc(100vh - 220px);
		object-fit: contain;
	}
	.lightbox-still {
		position: relative;
		aspect-ratio: 16 / 9;
		background: var(--tone, var(--surface-alt));
	}
	.side-col {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.side-card {
		padding: 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-panel);
		background: var(--surface);
	}
	.side-card h2 {
		font-size: 16px;
	}
	.fact-grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 18px 16px;
		margin-top: 14px;
	}
	.fact {
		display: flex;
		flex-direction: column;
		gap: 3px;
		min-width: 0;
	}
	.fact span {
		font-size: var(--t-caption);
		font-weight: 700;
		color: var(--dim);
	}
	.fact strong {
		font-size: var(--t-meta);
		font-weight: 600;
	}
	.side-genres {
		padding: 4px 0;
	}
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 14px;
	}
	.empty-note,
	.muted-line {
		margin-top: 14px;
		font-size: var(--t-meta);
		color: var(--muted);
	}
	.back {
		margin-top: 20px;
	}
	.error-wrap {
		max-width: 720px;
		padding-top: 48px;
	}
	.band-skeleton,
	.body-skeleton .block {
		border-radius: var(--r-panel);
		background: var(--surface);
	}
	.band-skeleton {
		height: 400px;
	}
	.body-skeleton {
		display: flex;
		flex-direction: column;
		gap: 24px;
		margin-top: 32px;
	}
	.body-skeleton .block {
		height: 200px;
		border: 1px solid var(--border);
	}
	.body-skeleton .short {
		height: 120px;
	}

	@media (max-width: 1279px) and (min-width: 1024px) {
		.band-inner {
			width: calc(100% - 64px);
			gap: 24px;
		}
		.hero-poster {
			flex-basis: 220px;
			width: 220px;
			height: 310px;
		}
		.detail-body {
			grid-template-columns: minmax(0, 1fr) 330px;
		}
		.char-row {
			gap: 16px;
		}
	}

	@media (max-width: 1023px) {
		.hero-band {
			height: 220px;
		}
		.m1 {
			width: 260px;
			height: 260px;
			top: -80px;
			right: -40px;
		}
		.m2 {
			width: 160px;
			height: 160px;
			top: 40px;
			right: -20px;
		}
		.band-inner {
			width: 100%;
			padding: 20px;
			gap: 16px;
		}
		.hero-poster {
			flex: 0 0 116px;
			width: 116px;
			height: 164px;
			border-radius: 12px;
		}
		.hero-poster :global(.label) {
			font-size: 12px;
		}
		.band-info h1 {
			font-size: 19px;
			line-height: 1.25;
		}
		.jp {
			margin-top: 18px;
			font-size: var(--t-caption);
		}
		.score-line {
			margin-top: 8px;
			gap: 8px;
		}
		.score-badge {
			width: 86px;
			height: 24px;
			font-size: var(--t-caption);
		}
		.rank {
			font-size: var(--t-caption);
		}
		.rank-long {
			display: none;
		}
		.rank-short {
			display: inline;
		}
		.syn-hero,
		.facts-line,
		.status-note,
		.band-actions,
		.detail-body {
			display: none;
		}
		.m-band-meta {
			position: absolute;
			left: 152px;
			top: 152px;
			display: flex;
			flex-direction: column;
			gap: 2px;
		}
		.m-band-meta p {
			font-size: var(--t-caption);
			color: var(--hero-muted);
			max-width: 220px;
		}
		.mobile-body {
			display: flex;
			flex-direction: column;
			gap: 24px;
			width: calc(100% - 40px);
			margin-inline: auto;
			padding-block: 18px 40px;
		}
		.m-genres {
			display: flex;
			gap: 8px;
			overflow-x: auto;
			scrollbar-width: none;
		}
		.m-genres::-webkit-scrollbar {
			display: none;
		}
		.m-genres :global(.chip) {
			height: 30px;
			padding-inline: 14px;
			font-size: var(--t-caption);
		}
		.m-section h2 {
			font-size: var(--t-section);
		}
		.m-section h2 + p,
		.m-synopsis {
			margin-top: 8px;
			font-size: var(--t-body);
			color: var(--muted);
			line-height: 1.55;
		}
		.m-synopsis {
			display: -webkit-box;
			-webkit-line-clamp: 4;
			line-clamp: 4;
			-webkit-box-orient: vertical;
			overflow: hidden;
		}
		.m-synopsis.open {
			display: block;
			-webkit-line-clamp: unset;
			line-clamp: unset;
			overflow: visible;
		}
		.more {
			margin-top: 8px;
			font-size: var(--t-meta);
			font-weight: 700;
			color: var(--primary);
		}
		.fact-card {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 16px;
			margin-top: 10px;
			padding: 16px;
			border: 1px solid var(--border);
			border-radius: var(--r-card);
			background: var(--surface);
		}
		.char-row {
			display: flex;
			gap: 14px;
			margin-top: 12px;
			overflow-x: auto;
			scrollbar-width: none;
		}
		.char {
			flex: 0 0 56px;
		}
		.avatar {
			width: 48px;
			height: 48px;
		}
		.avatar span {
			font-size: 20px;
		}
		.char strong {
			margin-top: 8px;
			font-size: var(--t-caption);
			white-space: nowrap;
			overflow: hidden;
			text-overflow: ellipsis;
		}
		.char small {
			font-size: 11px;
		}
		.ep-card {
			margin-top: 10px;
			padding: 4px 14px;
			border: 1px solid var(--border);
			border-radius: var(--r-card);
			background: var(--surface);
		}
		.ep-row {
			display: grid;
			grid-template-columns: 34px minmax(0, 1fr);
			align-items: center;
			gap: 8px;
			min-height: 54px;
			border-bottom: 1px solid var(--border);
			color: var(--ink);
			text-decoration: none;
		}
		.ep-row:last-child {
			border-bottom: 0;
		}
		.ep-row:hover {
			text-decoration: none;
		}
		.ep-row .einfo strong {
			font-size: var(--t-meta);
		}
		.ep-row .einfo small {
			font-size: 11px;
		}
		.m-recs {
			margin-top: 12px;
			margin-inline: -20px;
			padding-inline: 20px;
			scroll-snap-type: none;
		}
		.m-recs > :global(*) {
			flex: 0 0 176px;
			width: 176px;
		}
		.muted-line {
			font-size: var(--t-meta);
			color: var(--muted);
		}
		dialog {
			width: calc(100vw - 24px);
			padding: 14px;
		}
		.lightbox-head {
			margin-bottom: 10px;
		}
		.lightbox-frame img {
			max-height: calc(100vh - 180px);
		}
	}
</style>
