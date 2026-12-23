<script lang="ts">
	let {
		title,
		sub = null,
		subMobile = undefined,
		href = null,
		linkLabel = null,
		level = 2
	}: {
		title: string;
		sub?: string | null;
		subMobile?: string | null;
		href?: string | null;
		linkLabel?: string | null;
		level?: 1 | 2;
	} = $props();
</script>

<div class="section-header" class:swap-sub={subMobile !== undefined}>
	<div class="text">
		{#if level === 1}
			<h1>{title}</h1>
		{:else}
			<h2>{title}</h2>
		{/if}
		{#if sub}<p class="desktop-sub">{sub}</p>{/if}
		{#if subMobile}<p class="mobile-sub">{subMobile}</p>{/if}
	</div>
	{#if href && linkLabel}
		<a class="link" href={href}>{linkLabel}</a>
	{/if}
</div>

<style>
	.section-header {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
	}
	h2 {
		font-size: 19px;
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	p {
		font-size: var(--t-meta);
		color: var(--muted);
		max-width: none;
	}
	.mobile-sub {
		display: none;
	}
	.link {
		font-size: var(--t-body);
		font-weight: 700;
		white-space: nowrap;
	}
	@media (max-width: 1023px) {
		.swap-sub .desktop-sub {
			display: none;
		}
		.swap-sub .mobile-sub {
			display: block;
		}
		h2 {
			font-size: var(--t-section);
		}
		.link {
			font-size: var(--t-meta);
		}
	}
</style>
