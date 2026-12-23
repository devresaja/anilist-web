import type { Anime } from './types';

/** Satu dialog trailer untuk seluruh aplikasi. */
let current = $state<Anime | null>(null);
let trigger: HTMLElement | null = null;

export const trailerState = {
	get current() {
		return current;
	},
	open(anime: Anime) {
		trigger =
			document.activeElement instanceof HTMLElement ? document.activeElement : null;
		current = anime;
	},
	close() {
		if (current === null) return;
		current = null;
		const target = trigger;
		trigger = null;
		requestAnimationFrame(() => target?.focus());
	}
};
