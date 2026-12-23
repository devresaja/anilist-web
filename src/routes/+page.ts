import { airingToday, seasonNow, topAnime, WEEK } from '../lib/api/anime';
import { settle } from '../lib/api/settle';

export function load() {
	const day = WEEK[(new Date().getDay() + 6) % 7];

	const feed = settle(
		Promise.all([
			seasonNow(12),
			topAnime(12),
			airingToday(day.key).then((entries) =>
				entries
					.filter((entry) => entry.anime.status === 'airing' || entry.anime.status === 'unknown')
					.sort((a, b) => (a.airingAt ?? '99:99').localeCompare(b.airingAt ?? '99:99'))
					.slice(0, 5)
			)
		])
	);

	return { feed, day: day.key };
}
