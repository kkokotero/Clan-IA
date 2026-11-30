<script lang="ts">
	import type { LayoutProps } from './$types';

	import Header from '#lib/components/Header.svelte';
	
	import favicon from '#lib/images/favicon.svg';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/svg+xml" href={favicon} />
	<title>Clan IA</title>
</svelte:head>

<div class="app">
	<header>
		<Header />
	</header>

	<main>
		{@render children()}
	</main>
</div>

<style>

	:global(*),
	:global(*::before),
	:global(*::after) {
		font-family: -apple-system-body, ui-sans-serif, -apple-system, "system-ui", "Segoe UI", Helvetica, "Apple Color Emoji", Arial, "sans-serif", "Segoe UI Emoji", "Segoe UI Symbol";

		interpolate-size: allow-keywords;
		box-sizing: border-box;
		margin: 0;
		padding: 0;

		line-height: 1.5;
	}
</style>