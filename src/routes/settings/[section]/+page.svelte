<script lang="ts">
  import { page } from '$app/state';

  const section = $derived(page.params.section);
 </script>

<h1>Settings {section}</h1>