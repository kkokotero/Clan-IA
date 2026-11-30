<script lang="ts">
  import { page } from '$app/state';

  const id = $derived(page.params.id);
 </script>

<h1>Chat {id}</h1>