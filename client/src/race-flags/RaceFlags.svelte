<script lang="ts">
  import Checkers from '../lib/components/Checkers.svelte'
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import { race } from '../lib/socket.svelte.js'
  import type { Mode } from '../lib/types.js'

  /** `finished` draws the chequered flag over its white. */
  const FLAGS: Record<Mode, { name: string; color: string }> = {
    safe: { name: 'Safe', color: 'bg-green-600' },
    hazard: { name: 'Hazard', color: 'bg-yellow-400' },
    danger: { name: 'Danger', color: 'bg-red-600' },
    finished: { name: 'Finish', color: 'bg-white' },
  }

  const mode: Mode = $derived.by(() => {
    const known = race.state?.mode
    if (!known) return 'danger'
    if (race.connection !== 'connected' && known !== 'finished') return 'danger'
    return known
  })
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
