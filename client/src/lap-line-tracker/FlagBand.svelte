<script lang="ts">
  import Checkers from '../lib/components/Checkers.svelte'
  import { MODE } from '../lib/modes.js'
  import { race } from '../lib/socket.svelte.js'
  import type { Mode } from '../lib/types.js'

  /** A mini Race Flag: the band's colour and word colour per flag. Hazard is the bright yellow, as on Race Control's big cards. */
  const BAND: Record<Exclude<Mode, 'finished'>, string> = {
    safe: 'bg-green-600 text-white',
    hazard: 'bg-yellow-400 text-zinc-950',
    danger: 'bg-red-600 text-white',
  }

  const mode = $derived(race.state?.mode ?? 'danger')
  /** Offline, the band turns grey but keeps the last known word, so it isn't read as the live flag. Finish can't change, so it stays. */
  const stale = $derived(race.connection !== 'connected')
  const word = $derived(mode === 'finished' ? 'Finish' : MODE[mode].word)
</script>

<!-- Always on the page, so a race starting or finishing never moves the tiles. -->
<div
  class={[
    'relative flex-none flex items-center h-9 px-3.5 rounded-[0.625rem] overflow-hidden text-[0.9375rem] font-bold tracking-[-0.005em] transition-colors duration-300',
    mode === 'finished'
      ? 'bg-white'
      : stale
        ? 'bg-zinc-200 text-zinc-500'
        : BAND[mode],
  ]}
  role="status"
  aria-label="Race flag: {word}"
>
  {#if mode === 'finished'}
    <Checkers across={2} />
    <span
      class="relative inline-flex items-center h-6 px-2.5 -ml-2 rounded-md bg-zinc-950 text-white"
    >
      {word}
    </span>
  {:else}
    {word}
  {/if}
</div>
