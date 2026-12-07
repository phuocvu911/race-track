<script lang="ts">
  import Checkers from '../lib/components/Checkers.svelte'
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import { FLAGS, flagMode } from '../lib/flags.js'

  const mode = $derived(flagMode())
</script>

<div class="h-dvh flex flex-col">
  <DisplayHeader display="race-flags" />
  <!-- Outside the flag: an image role hides what's inside it from screen readers. -->
  <h1 class="sr-only">Race flag</h1>
  <main
    class="relative flex-1 min-h-0 {FLAGS[mode].color}"
    role="img"
    aria-label="Flag: {FLAGS[mode].name}"
  >
    {#if mode === 'finished'}
      <Checkers across={6} />
    {/if}
  </main>
</div>
