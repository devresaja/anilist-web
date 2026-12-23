import type { Mood } from '../types';

/** Suasana tontonan dan genre Tenrai tujuannya. */
export const MOODS: Mood[] = [
	{ key: 'pendek', genres: ['Slice of Life', 'Comedy'] },
	{ key: 'nangis', genres: ['Drama', 'Tragedy'] },
	{ key: 'comfort', genres: ['Slice of Life', 'Comedy'] },
	{ key: 'mind', genres: ['Psychological', 'Mystery'] },
	{ key: 'duel', genres: ['Action', 'Adventure'] },
	{ key: 'slow', genres: ['Romance'] }
];

/** ID genre MAL untuk nama yang dipakai suasana (jika daftar genre belum termuat). */
const KNOWN_GENRE_IDS: Record<string, number> = {
	Action: 1,
	Adventure: 2,
	Comedy: 4,
	Mystery: 7,
	Drama: 8,
	Romance: 22,
	'Slice of Life': 36,
	Psychological: 40,
	Tragedy: 58
};

/** URL /cari untuk sebuah suasana, memakai ID genre yang tersedia. */
export function moodHref(mood: Mood, available: { id: number; name: string }[] = []) {
	const ids = mood.genres
		.map(
			(name) =>
				available.find((genre) => genre.name.toLowerCase() === name.toLowerCase())?.id ??
				KNOWN_GENRE_IDS[name]
		)
		.filter((id): id is number => typeof id === 'number' && id > 0);

	const params = new URLSearchParams();
	if (ids.length) params.set('genres', ids.join(','));
	return `/cari${params.size ? `?${params.toString()}` : ''}`;
}
