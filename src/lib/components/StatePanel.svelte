<script lang="ts">
	import Button from './Button.svelte';

	let {
		tone = 'empty',
		title,
		message,
		actionLabel = null,
		onaction = null,
		href = null
	}: {
		tone?: 'empty' | 'error';
		title: string;
		message: string;
		actionLabel?: string | null;
		onaction?: (() => void) | null;
		href?: string | null;
	} = $props();
</script>

<div class="panel" class:error={tone === 'error'} role={tone === 'error' ? 'alert' : 'status'}>
	<span class="mark" aria-hidden="true">{tone === 'error' ? '!' : '·'}</span>
	<div class="text">
		<h3>{title}</h3>
		<p>{message}</p>
	</div>
	{#if actionLabel && (onaction || href)}
		<Button variant="ghost" size="sm" {href} onclick={onaction}>{actionLabel}</Button>
	{/if}
</div>

<style>
	.panel {
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 20px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
	}
	.mark {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		flex: 0 0 auto;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		background: var(--primary-soft);
		color: var(--primary);
		font-family: var(--font-display);
		font-size: 20px;
		font-weight: 700;
	}
	.error .mark {
		background: var(--danger-soft);
		color: var(--danger);
	}
	.text {
		flex: 1;
		min-width: 0;
	}
	h3 {
		font-size: var(--t-lead);
	}
	p {
		margin-top: 4px;
		font-size: var(--t-meta);
		color: var(--muted);
	}
	@media (max-width: 1023px) {
		.panel {
			flex-wrap: wrap;
			padding: 16px;
		}
		.text {
			flex-basis: calc(100% - 52px);
		}
	}
</style>
