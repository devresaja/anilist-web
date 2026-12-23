import { animeBundle } from '../../../lib/api/anime';
import { settle } from '../../../lib/api/settle';

export function load({ params }: { params: { id: string } }) {
	const id = Number(params.id);
	if (!Number.isFinite(id) || id <= 0) {
		return {
			bundle: Promise.resolve({
				ok: false as const,
				error: 'Judul tidak ditemukan. Periksa alamat halaman lalu coba lagi.'
			})
		};
	}

	return { bundle: settle(animeBundle(id)) };
}
