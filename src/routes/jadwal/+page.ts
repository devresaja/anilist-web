import { airingToday, WEEK } from '../../lib/api/anime';
import { settle } from '../../lib/api/settle';
import type { ScheduleDay } from '../../lib/types';

export function load({ url }: { url: URL }) {
	const now = new Date();
	const todayIndex = (now.getDay() + 6) % 7;
	const param = url.searchParams.get('hari') as ScheduleDay | null;
	const day = WEEK.some((d) => d.key === param) ? (param as ScheduleDay) : WEEK[todayIndex].key;

	const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - todayIndex);
	const week = WEEK.map((entry, index) => {
		const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
		return {
			...entry,
			dayNumber: date.getDate(),
			iso: date.toISOString()
		};
	});

	const feed = Promise.all(WEEK.map((entry) => settle(airingToday(entry.key))));

	return {
		feed,
		day,
		todayIndex,
		week,
		tomorrowIndex: (todayIndex + 1) % 7
	};
}
