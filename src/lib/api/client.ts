/**
 * Klien Tenrai API v1 untuk browser.
 *
 * Semua panggilan lewat satu antrean dan cache in-memory agar tetap di bawah
 * batas publik 4 permintaan/detik dan 120/menit.
 */

const BASE = 'https://api.tenrai.org/v1';

type CacheEntry = { at: number; data: unknown };

const cache = new Map<string, CacheEntry>();
const TTL_MS = 10 * 60 * 1000;
const MIN_GAP_MS = 320; // ≈3 permintaan/detik, di bawah batas 4/detik

let queue: Promise<unknown> = Promise.resolve();
let lastCall = 0;

function wait(ms: number) {
	return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export class TenraiError extends Error {
	constructor(
		message: string,
		readonly status: number,
		readonly url: string
	) {
		super(message);
		this.name = 'TenraiError';
	}
}

interface ErrorPayload {
	message?: string;
	error?: string;
}

async function errorMessage(res: Response) {
	try {
		const payload = (await res.json()) as ErrorPayload;
		return payload.message || payload.error || null;
	} catch {
		return null;
	}
}

export async function tenraiGet<T>(
	path: string,
	params?: Record<string, string | number | boolean | undefined>
) {
	const url = new URL(BASE + path);
	for (const [key, value] of Object.entries(params ?? {})) {
		if (value !== undefined && value !== '' && value !== null) url.searchParams.set(key, String(value));
	}

	const key = url.toString();
	const hit = cache.get(key);
	if (hit && Date.now() - hit.at < TTL_MS) return hit.data as T;

	const run = async () => {
		const gap = MIN_GAP_MS - (Date.now() - lastCall);
		if (gap > 0) await wait(gap);
		lastCall = Date.now();

		let res = await fetch(key, { headers: { accept: 'application/json' } });

		// Tenrai mengirim Retry-After saat batas 4 permintaan/detik terlewati.
		if (res.status === 429) {
			const retryAfter = Number(res.headers.get('retry-after'));
			const pause = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : 1;
			await wait(Math.min(5, pause) * 1000);
			lastCall = Date.now();
			res = await fetch(key, { headers: { accept: 'application/json' } });
		}

		if (!res.ok) {
			const message = await errorMessage(res);
			throw new TenraiError(
				message ?? `Tenrai menolak permintaan (${res.status})`,
				res.status,
				key
			);
		}

		const data = (await res.json()) as T;
		cache.set(key, { at: Date.now(), data });
		return data;
	};

	const result = queue.then(run, run);
	queue = result.catch(() => undefined);
	return result as Promise<T>;
}
