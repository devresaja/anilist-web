<script lang="ts">
	let { compact = false, count = 1 }: { compact?: boolean; count?: number } = $props();
</script>

<div class="skeletons" aria-hidden="true">
	{#each Array(count) as _, i (i)}
		<div class="skeleton" class:compact>
			<div class="poster"></div>
			<div class="line w80"></div>
			<div class="line w50"></div>
		</div>
	{/each}
</div>

<style>
	.skeletons {
		display: contents;
	}
	.skeleton {
		display: flex;
		flex-direction: column;
		width: 220px;
		border: 1px solid var(--border);
		border-radius: var(--r-card);
		background: var(--surface);
		overflow: hidden;
	}
	.poster {
		height: 248px;
		background: var(--surface-alt);
		animation: pulse 1.4s ease-in-out infinite;
	}
	.line {
		height: 12px;
		margin: 10px 14px 0;
		border-radius: 6px;
		background: var(--surface-alt);
		animation: pulse 1.4s ease-in-out infinite;
	}
	.line:last-child {
		margin-bottom: 14px;
	}
	.w80 {
		width: 70%;
	}
	.w50 {
		width: 45%;
		height: 10px;
	}
	.compact {
		width: 176px;
		border-radius: 14px;
	}
	.compact .poster {
		height: 198px;
	}
	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.55;
		}
	}
	@media (max-width: 1023px) {
		.skeleton {
			width: 176px;
			border-radius: 14px;
		}
		.poster {
			height: 198px;
		}
	}
</style>
