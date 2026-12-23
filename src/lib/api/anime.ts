/** Pemetaan respons Tenrai (skema Jikan v4) ke model UI. */

import { tenraiGet } from './client';
import type {
	Anime,
	CatalogueFilters,
	Character,
	Episode,
	Genre,
	ScheduleDay,
	ScheduleEntry
} from '../types';

interface RawGenre {
	mal_id: number;
	name: string;
	count?: number | null;
}

interface RawImage {
	jpg?: { image_url?: string | null; large_image_url?: string | null };
	webp?: { image_url?: string | null; large_image_url?: string | null };
}

interface RawAnime {
	mal_id: number;
	title: string;
	title_english: string | null;
	title_japanese: string | null;
	synopsis: string | null;
	images?: RawImage;
	trailer?: { youtube_id?: string | null };
	score: number | null;
	rank: number | null;
	members: number | null;
	episodes: number | null;
	duration: string | null;
	rating: string | null;
	status: string | null;
	season: string | null;
	year: number | null;
	aired?: { from?: string | null; to?: string | null; string?: string | null };
	studios?: { name: string }[];
	source?: string | null;
	genres?: RawGenre[];
	broadcast?: { day?: string | null; time?: string | null; string?: string | null };
}

function pickImage(image?: RawImage) {
	return (
		image?.jpg?.large_image_url ??
		image?.webp?.large_image_url ??
		image?.jpg?.image_url ??
		image?.webp?.image_url ??
		null
	);
}

/** Tile galeri memakai gambar default agar tiga gambar cepat termuat. */
function pickGalleryImage(image?: RawImage) {
	return (
		image?.jpg?.image_url ??
		image?.webp?.image_url ??
		image?.jpg?.large_image_url ??
		image?.webp?.large_image_url ??
		null
	);
}

interface RawList<T> {
	data: T[];
	pagination?: { has_next_page: boolean; current_page: number; last_visible_page: number };
}

function statusOf(raw: string | null): Anime['status'] {
	const value = (raw ?? '').toLowerCase();
	if (value.includes('currently')) return 'airing';
	if (value.includes('finished')) return 'complete';
	if (value.includes('not yet')) return 'upcoming';
	return 'unknown';
}

function tone(seed: number) {
	const tones = ['teal', 'coral', 'gold', 'slate', 'moss', 'plum', 'ink'] as const;
	return tones[seed % tones.length];
}

export function toAnime(raw: RawAnime): Anime {
	return {
		id: raw.mal_id,
		title: raw.title,
		titleEnglish: raw.title_english,
		titleJapanese: raw.title_japanese,
		synopsis: raw.synopsis,
		poster: pickImage(raw.images),
		trailerId: raw.trailer?.youtube_id ?? null,
		score: raw.score,
		rank: raw.rank,
		members: raw.members,
		episodes: raw.episodes,
		duration: raw.duration,
		rating: raw.rating,
		status: statusOf(raw.status),
		season: raw.season,
		year: raw.year,
		airedFrom: raw.aired?.from ?? null,
		airedTo: raw.aired?.to ?? null,
		studio: raw.studios?.[0]?.name ?? null,
		source: raw.source ?? null,
		genres: (raw.genres ?? []).map((g) => ({ id: g.mal_id, name: g.name, count: null }))
	};
}

/** Warna poster placeholder, stabil per judul. */
export function posterTone(anime: Pick<Anime, 'id'>) {
	return tone(anime.id);
}

export async function topAnime(limit = 12): Promise<Anime[]> {
	const res = await tenraiGet<RawList<RawAnime>>('/top/anime', {
		limit,
		filter: 'bypopularity',
		sfw: 'true'
	});
	return res.data.map(toAnime);
}

export async function seasonNow(limit = 12): Promise<Anime[]> {
	const res = await tenraiGet<RawList<RawAnime>>('/seasons/now', { limit, sfw: 'true' });
	return res.data.map(toAnime);
}

const EXPLICIT_GENRES = new Set(['Hentai', 'Erotica']);

export async function genres(): Promise<Genre[]> {
	const res = await tenraiGet<RawList<RawGenre>>('/genres/anime', {
		filter: 'genres',
		sfw: 'true'
	});
	return res.data
		.filter((g) => !EXPLICIT_GENRES.has(g.name))
		.map((g) => ({ id: g.mal_id, name: g.name, count: g.count ?? null }));
}

export async function airingToday(day: ScheduleDay): Promise<ScheduleEntry[]> {
	const res = await tenraiGet<RawList<RawAnime>>('/schedules', {
		filter: day,
		sfw: 'true',
		limit: 100
	});
	return res.data
		.map((raw) => ({
			anime: toAnime(raw),
			episode: null,
			airingAt: raw.broadcast?.time ?? null
		}))
		.filter((entry) => entry.anime.status === 'airing' || entry.anime.status === 'unknown');
}

export async function searchAnime(
	filters: CatalogueFilters,
	page = 1
): Promise<{ items: Anime[]; hasNext: boolean; total: number }> {
	const yearRange: { min?: number; max?: number } =
		filters.year === 'recent'
			? { min: new Date().getFullYear() - 3, max: new Date().getFullYear() }
			: filters.year === 'mid'
				? { min: 2020, max: 2022 }
				: filters.year === 'old'
					? { max: 2019 }
					: {};

	const res = await tenraiGet<RawList<RawAnime> & { pagination?: { items?: { total?: number } } }>(
		'/anime',
		{
			q: filters.query || undefined,
			genres: filters.genres.length ? filters.genres.join(',') : undefined,
			status: filters.status ?? undefined,
			min_score: filters.minScore || undefined,
			order_by: filters.orderBy,
			sort: 'desc',
			min_year: yearRange.min,
			max_year: yearRange.max,
			page,
			limit: 18,
			sfw: 'true'
		}
	);

	return {
		items: res.data.map(toAnime),
		hasNext: res.pagination?.has_next_page ?? false,
		total: res.pagination?.items?.total ?? res.data.length
	};
}

export interface AnimeBundle {
	anime: Anime;
	episodes: Episode[];
	characters: Character[];
	recommendations: Anime[];
	pictures: string[];
}

export async function animeBundle(id: number): Promise<AnimeBundle> {
	const [full, eps, chars, recs, pics] = await Promise.all([
		tenraiGet<{ data: RawAnime }>(`/anime/${id}/full`),
		tenraiGet<RawList<{ mal_id: number; title: string | null; aired: string | null; filler: boolean }>>(
			`/anime/${id}/episodes`
		).catch(() => ({ data: [] })),
		tenraiGet<
			RawList<{
				character: { mal_id: number; name: string; images?: RawImage };
				role: string;
			}>
		>(`/anime/${id}/characters`).catch(() => ({ data: [] })),
		tenraiGet<RawList<{ entry: RawAnime }>>(`/anime/${id}/recommendations`).catch(() => ({ data: [] })),
		tenraiGet<RawList<RawImage>>(`/anime/${id}/pictures`).catch(() => ({ data: [] }))
	]);

	const characters = (chars.data ?? [])
		.map((c) => ({
			id: c.character.mal_id,
			name: c.character.name,
			image: pickImage(c.character.images),
			role: c.role
		}))
		.sort((a, b) => Number(b.role === 'Main') - Number(a.role === 'Main'))
		.slice(0, 8);

	return {
		anime: toAnime(full.data),
		episodes: (eps.data ?? []).map((e) => ({
			number: e.mal_id,
			title: e.title,
			aired: e.aired,
			filler: e.filler
		})),
		characters,
		recommendations: (recs.data ?? []).slice(0, 6).map((r) => toAnime(r.entry)),
		pictures: (pics.data ?? [])
			.map(pickGalleryImage)
			.filter((url): url is string => Boolean(url))
	};
}

export const WEEK: { key: ScheduleDay }[] = [
	{ key: 'monday' },
	{ key: 'tuesday' },
	{ key: 'wednesday' },
	{ key: 'thursday' },
	{ key: 'friday' },
	{ key: 'saturday' },
	{ key: 'sunday' }
];
