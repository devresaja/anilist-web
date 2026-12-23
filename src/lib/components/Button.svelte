<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		variant = 'primary',
		href = null,
		onclick = null,
		type = 'button',
		size = 'md',
		block = false,
		external = false,
		ariaLabel = undefined,
		children
	}: {
		variant?: 'primary' | 'ghost';
		href?: string | null;
		onclick?: (() => void) | null;
		type?: 'button' | 'submit';
		size?: 'md' | 'sm';
		block?: boolean;
		external?: boolean;
		ariaLabel?: string;
		children: Snippet;
	} = $props();
</script>

{#if href}
	<a
		class="btn {variant} {size}"
		class:block
		{href}
		target={external ? '_blank' : undefined}
		rel={external ? 'noreferrer' : undefined}
		aria-label={ariaLabel}
	>
		{@render children()}
	</a>
{:else}
	<button class="btn {variant} {size}" class:block {type} aria-label={ariaLabel} {onclick}>
		{@render children()}
	</button>
{/if}

<style>
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		height: 52px;
		padding-inline: 24px;
		border-radius: 16px;
		font-size: var(--t-lead);
		font-weight: 800;
		line-height: 1.2;
		text-align: center;
		text-decoration: none;
		transition:
			background-color var(--fast) var(--ease),
			border-color var(--fast) var(--ease),
			color var(--fast) var(--ease);
	}
	.btn:hover {
		text-decoration: none;
	}
	.primary {
		background: var(--primary);
		color: var(--on-primary);
	}
	.primary:hover {
		background: var(--primary-hover);
	}
	.ghost {
		background: var(--surface-alt);
		color: var(--ink);
		border: 1px solid var(--border);
		font-weight: 700;
	}
	.ghost:hover {
		background: var(--surface-high);
	}
	.sm {
		height: 36px;
		padding-inline: 16px;
		border-radius: 10px;
		font-size: var(--t-meta);
	}
	.block {
		width: 100%;
	}
	@media (max-width: 1023px) {
		.md {
			height: 48px;
			border-radius: 12px;
			font-size: var(--t-body);
		}
	}
</style>
