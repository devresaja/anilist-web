import { genres, searchAnime } from '../../lib/api/anime';
import { settle } from '../../lib/api/settle';
import type { CatalogueFilters } from '../../lib/types';

export function load({ url }: { url: URL }) {
	const params = url.searchParams;

	const statusParam = params.get('status');
	const status: CatalogueFilters['status'] =
		statusParam === 'airing' || statusParam === 'complete' || statusParam === 'upcoming'
			? statusParam
			: null;

	const yearParam = params.get('year');
	const year: CatalogueFilters['year'] =
		yearParam === 'recent' || yearParam === 'mid' || yearParam === 'old' ? yearParam : null;

	const orderParam = params.get('order');
	const orderBy: CatalogueFilters['orderBy'] =
		orderParam === 'popularity' || orderParam === 'start_date' ? orderParam : 'score';

	const genreIds = params
		.getAll('genres')
		.flatMap((value) => value.split(','))
		.map(Number)
		.filter((n) => Number.isFinite(n) && n > 0);

	const scoreParam = Number(params.get('score') ?? 0);
	const pageParam = Number(params.get('page') ?? 1);

	const filters: CatalogueFilters = {
		query: params.get('q') ?? '',
		genres: [...new Set(genreIds)],
		status,
		year,
		minScore: Number.isFinite(scoreParam) ? Math.min(10, Math.max(0, scoreParam)) : 0,
		orderBy
	};

	const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;

	const feed = settle(Promise.all([searchAnime(filters, page), genres()]));

	return { feed, filters, page };
}
