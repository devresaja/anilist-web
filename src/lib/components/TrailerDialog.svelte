<script lang="ts">
	import { t } from '../i18n.svelte';
	import { trailerState } from '../trailer.svelte';

	let dialogEl = $state<HTMLDialogElement | null>(null);
	let anime = $derived(trailerState.current);
	let open = $derived(anime !== null);

	$effect(() => {
		const el = dialogEl;
		if (!el) return;
		if (open && !el.open) el.showModal();
		if (!open && el.open) el.close();
	});

	function handleClose() {
		trailerState.close();
	}
</script>

<dialog bind:this={dialogEl} onclose={handleClose} aria-labelledby="trailer-title">
	{#if anime}
		<div class="head">
			<div>
				<h2 id="trailer-title">{t('trailer.title')}</h2>
				<p>{anime.title}</p>
			</div>
			<button class="close" type="button" onclick={() => trailerState.close()} aria-label={t('trailer.close')}>
				<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
					<path d="M2 2l12 12M14 2L2 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
				</svg>
			</button>
		</div>
		<div class="frame">
			{#if anime.trailerId}
				<iframe
					src="https://www.youtube-nocookie.com/embed/{anime.trailerId}?autoplay=1&rel=0"
					title="{t('trailer.title')} — {anime.title}"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					allowfullscreen
				></iframe>
			{:else}
				<p class="missing">{t('trailer.missing')}</p>
			{/if}
		</div>
		<p class="note">{t('trailer.note')}</p>
	{/if}
</dialog>

<style>
	dialog {
		width: min(900px, calc(100vw - 32px));
		padding: 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-panel);
		background: var(--surface);
		color: var(--ink);
		box-shadow: 0 24px 80px rgba(0, 0, 0, 0.55);
	}
	dialog::backdrop {
		background: rgba(5, 6, 7, 0.78);
		backdrop-filter: blur(4px);
	}
	.head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 16px;
		margin-bottom: 14px;
	}
	h2 {
		font-size: var(--t-section);
	}
	p {
		font-size: var(--t-meta);
		color: var(--muted);
		margin-top: 2px;
	}
	.close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 0 0 auto;
		width: 44px;
		height: 44px;
		border: 1px solid var(--border);
		border-radius: 12px;
		background: var(--surface-alt);
		color: var(--ink);
	}
	.close:hover {
		background: var(--surface-high);
	}
	.frame {
		position: relative;
		aspect-ratio: 16 / 9;
		border-radius: 12px;
		overflow: hidden;
		background: var(--bg);
	}
	iframe {
		width: 100%;
		height: 100%;
		border: 0;
	}
	.missing {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 100%;
		color: var(--muted);
	}
	.note {
		margin-top: 12px;
		font-size: var(--t-caption);
		color: var(--dim);
	}
	@media (max-width: 1023px) {
		dialog {
			width: calc(100vw - 24px);
			padding: 14px;
		}
		.head {
			margin-bottom: 10px;
		}
	}
</style>
