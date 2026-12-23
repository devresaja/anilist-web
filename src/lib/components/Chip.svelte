<script lang="ts">
	let {
		label,
		active = false,
		href = null,
		onclick = null,
		removable = false,
		ariaLabel = undefined
	}: {
		label: string;
		active?: boolean;
		href?: string | null;
		onclick?: (() => void) | null;
		removable?: boolean;
		ariaLabel?: string;
	} = $props();
</script>

{#if href}
	<a class="chip" class:active href={href} aria-current={active ? 'true' : undefined} aria-label={ariaLabel}>
		{label}
		{#if removable}<span class="x" aria-hidden="true">×</span>{/if}
	</a>
{:else}
	<button class="chip" class:active type="button" {onclick} aria-pressed={active} aria-label={ariaLabel}>
		{label}
		{#if removable}<span class="x" aria-hidden="true">×</span>{/if}
	</button>
{/if}

<style>
	.chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		height: 38px;
		padding-inline: 18px;
		border: 1px solid var(--border);
		border-radius: var(--r-pill);
		background: var(--surface-alt);
		color: var(--ink);
		font-size: var(--t-meta);
		font-weight: 700;
		line-height: 1;
		text-decoration: none;
		white-space: nowrap;
		transition:
			background-color var(--fast) var(--ease),
			color var(--fast) var(--ease),
			border-color var(--fast) var(--ease);
	}
	.chip:hover {
		background: var(--surface-high);
		text-decoration: none;
	}
	.chip.active {
		background: var(--primary-soft);
		border-color: transparent;
		color: var(--primary);
	}
	.x {
		font-size: 15px;
		line-height: 1;
		opacity: 0.8;
	}
	@media (max-width: 1023px) {
		.chip {
			height: 44px;
			padding-inline: 16px;
		}
	}
</style>
