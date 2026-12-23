/** Bentuk data yang dipakai UI, dirapikan dari respons Tenrai API. */

export type PosterTone = 'teal' | 'coral' | 'gold' | 'slate' | 'moss' | 'plum' | 'ink';

export interface Genre {
	id: number;
	name: string;
	/** Jumlah judul di katalog Tenrai (null bila tidak dilaporkan). */
	count: number | null;
}

export interface Anime {
	id: number;
	title: string;
	titleEnglish: string | null;
	titleJapanese: string | null;
	synopsis: string | null;
	poster: string | null;
	trailerId: string | null;
	score: number | null;
	rank: number | null;
	members: number | null;
	episodes: number | null;
	duration: string | null;
	rating: string | null;
	status: 'airing' | 'complete' | 'upcoming' | 'unknown';
	season: string | null;
	year: number | null;
	airedFrom: string | null;
	airedTo: string | null;
	studio: string | null;
	source: string | null;
	genres: Genre[];
}

export interface Episode {
	number: number;
	title: string | null;
	aired: string | null;
	filler: boolean;
}

export interface Character {
	id: number;
	name: string;
	image: string | null;
	role: string;
}

export interface ScheduleEntry {
	anime: Anime;
	episode: number | null;
	airingAt: string | null;
}

export type ScheduleDay =
	| 'monday'
	| 'tuesday'
	| 'wednesday'
	| 'thursday'
	| 'friday'
	| 'saturday'
	| 'sunday';

export interface CatalogueFilters {
	query: string;
	genres: number[];
	status: 'airing' | 'complete' | 'upcoming' | null;
	year: 'recent' | 'mid' | 'old' | null;
	minScore: number;
	orderBy: 'score' | 'popularity' | 'start_date';
}

export interface Mood {
	key: string;
	/** Genre Tenrai yang dituju suasana ini. */
	genres: string[];
}
