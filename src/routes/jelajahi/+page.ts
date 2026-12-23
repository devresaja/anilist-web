import { airingToday, genres, WEEK } from '../../lib/api/anime';
import { settle } from '../../lib/api/settle';

export function load() {
	const day = WEEK[(new Date().getDay() + 6) % 7].key;

	const feed = settle(
		Promise.all([
			genres(),
			airingToday(day).then((entries) =>
				entries
					.sort((a, b) => (a.airingAt ?? '99:99').localeCompare(b.airingAt ?? '99:99'))
					.slice(0, 12)
			)
		])
	);

	return { feed, day };
}
