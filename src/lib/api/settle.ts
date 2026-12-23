/** Hasil load yang tidak pernah melempar: komponen memilih state sukses/gagal. */
export type Loaded<T> = { ok: true; data: T } | { ok: false; error: string };

export function errorMessage(error: unknown) {
	const message = error instanceof Error ? error.message : '';
	if (/fetch|network|load failed|failed to fetch/i.test(message)) {
		return 'Koneksi ke Tenrai terputus. Periksa jaringan lalu coba lagi.';
	}
	if (message) return message;
	return 'Koneksi ke API sedang bermasalah.';
}

/** Bungkus promise supaya kegagalan satu bagian tidak menjatuhkan seluruh layar. */
export function settle<T>(promise: Promise<T>): Promise<Loaded<T>> {
	return promise.then(
		(data) => ({ ok: true, data }) as const,
		(error: unknown) => ({ ok: false, error: errorMessage(error) }) as const
	);
}
