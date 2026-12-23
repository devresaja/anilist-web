import { getLocale, t } from '../i18n.svelte';

function localeTag() {
	return getLocale() === 'id' ? 'id-ID' : 'en-GB';
}

export function score(value: number | null | undefined) {
	if (value == null) return '—';
	return getLocale() === 'id'
		? value.toFixed(1).replace('.', ',')
		: value.toFixed(1);
}

export function episodeCount(value: number | null | undefined) {
	if (!value) return t('common.episodeTBA');
	return `${value} ${t(value === 1 ? 'common.episode' : 'common.episodes')}`;
}

export function compactNumber(value: number | null | undefined) {
	if (value == null) return '—';
	return new Intl.NumberFormat(localeTag(), {
		notation: 'compact',
		maximumFractionDigits: 1
	}).format(value);
}

export function shortDate(iso: string | null | undefined) {
	if (!iso) return '—';
	const date = new Date(iso);
	if (Number.isNaN(date.getTime())) return '—';
	return new Intl.DateTimeFormat(localeTag(), {
		day: 'numeric',
		month: 'short',
		year: 'numeric'
	}).format(date);
}

export function statusLabel(value: 'airing' | 'complete' | 'upcoming' | 'unknown') {
	if (value === 'airing') return t('status.airing');
	if (value === 'complete') return t('status.complete');
	if (value === 'upcoming') return t('status.upcoming');
	return t('status.unknown');
}

export function longDate(date: Date, withYear = true) {
	return new Intl.DateTimeFormat(localeTag(), {
		weekday: 'long',
		day: 'numeric',
		month: 'long',
		...(withYear ? { year: 'numeric' as const } : {})
	}).format(date);
}

/** Jam tayang JST → WIB (UTC+9 → UTC+7). */
export function jstToWib(time: string | null | undefined) {
	if (!time) return null;
	const [h, m] = time.split(':').map(Number);
	if (Number.isNaN(h) || Number.isNaN(m)) return null;
	const wib = (h - 2 + 24) % 24;
	return `${String(wib).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
