<script lang="ts">
	let {
		label,
		href,
		active = false,
		icon
	}: {
		label: string;
		href: string;
		active?: boolean;
		icon: 'home' | 'grid' | 'calendar' | 'search';
	} = $props();
</script>

<a class="tab" class:active {href} aria-current={active ? 'page' : undefined}>
	<span class="icon" aria-hidden="true">
		{#if icon === 'home'}
			<svg width="18" height="18" viewBox="0 0 18 18">
				<path d="M2 8l7-6 7 6v8H2V8z" fill="currentColor" />
			</svg>
		{:else if icon === 'grid'}
			<svg width="18" height="18" viewBox="0 0 18 18">
				<rect x="1" y="1" width="6" height="6" rx="1.5" fill="currentColor" />
				<rect x="11" y="1" width="6" height="6" rx="1.5" fill="currentColor" />
				<rect x="1" y="11" width="6" height="6" rx="1.5" fill="currentColor" />
				<rect x="11" y="11" width="6" height="6" rx="1.5" fill="currentColor" />
			</svg>
		{:else if icon === 'calendar'}
			<svg width="18" height="18" viewBox="0 0 18 18">
				<rect x="1.5" y="2.5" width="15" height="13.5" rx="3" fill="none" stroke="currentColor" stroke-width="2" />
				<path d="M1.5 6.5h15M5.5 1v3M12.5 1v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
			</svg>
		{:else}
			<svg width="18" height="18" viewBox="0 0 18 18">
				<circle cx="7.5" cy="7.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2" />
				<path d="M11.5 11.5l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
			</svg>
		{/if}
	</span>
	<span class="label">{label}</span>
</a>

<style>
	.tab {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 80px;
		height: 56px;
		gap: 2px;
		border-radius: 12px;
		color: var(--dim);
		text-decoration: none;
	}
	.tab:hover {
		color: var(--ink);
		text-decoration: none;
	}
	.tab.active {
		color: var(--primary);
	}
	.icon {
		display: inline-flex;
		height: 18px;
	}
	.label {
		font-size: var(--t-caption);
		font-weight: 600;
		line-height: 16px;
	}
	.tab.active .label {
		font-weight: 800;
	}
</style>
