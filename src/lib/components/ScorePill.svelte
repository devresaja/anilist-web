<script lang="ts">
	import { score } from '../utils/format';
	import { t } from '../i18n.svelte';

	let {
		value,
		label = null,
		variant = 'default'
	}: {
		value: number | null;
		label?: string | null;
		variant?: 'default' | 'mini' | 'hero';
	} = $props();
</script>

<span class="score-pill {variant}">{label ?? t('common.score')} {score(value)}</span>

<style>
	.score-pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		height: 28px;
		padding-inline: 14px;
		border-radius: 8px;
		background: var(--gold);
		color: var(--on-gold);
		font-size: var(--t-meta);
		font-weight: 800;
		white-space: nowrap;
	}
	.mini {
		height: 23px;
		min-width: 48px;
		padding-inline: 8px;
		font-size: var(--t-caption);
	}
	.hero {
		width: 104px;
		padding-inline: 0;
	}
</style>
