<script lang="ts">
	import { SessionStorage } from "storage-manager-js";
	import { SessionStorageKeys } from "#lib/constants";

	if (typeof window !== "undefined") {
		const hasKey = SessionStorage.has(SessionStorageKeys.Token);
	}

</script>

<svelte:head>
	<title>Clan IA - Inicio</title>
</svelte:head>

<section>
	<h1>
		to your new<br />SvelteKit app
	</h1>

	<h2>
		try editing <strong>src/routes/+page.svelte</strong>
	</h2>
</section>
