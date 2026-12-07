<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import { MAX_DRIVERS } from '../lib/race.js'
  import type { Session } from '../lib/types.js'

  interface Props {
    session: Session
    /** The session open in the editor. */
    selected: boolean
    /** The first upcoming session, the next one on track. */
    nextUp: boolean
    onselect: () => void
  }

  let { session, selected, nextUp, onselect }: Props = $props()

  let button = $state<HTMLButtonElement>()

  // Brings the card into view when it gets selected by something other than a click (New session, Undo, a delete).
  // `nearest` leaves a card that's already visible where it is.
  $effect(() => {
    if (selected) {
      button?.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: prefersReducedMotion.current ? 'instant' : 'smooth',
      })
    }
  })
</script>

<!-- Phone: a compact chip in the strip. Tablet: a fixed-width card in the strip. Desktop: full width in the list. -->
<button
  class="flex-none flex flex-col justify-center gap-px h-13 px-3.5 whitespace-nowrap md:w-42.5 md:h-15 lg:w-full lg:h-auto lg:min-h-15 lg:py-3 lg:whitespace-normal rounded-xl border border-zinc-200 shadow-xs bg-white text-zinc-950 text-left cursor-pointer aria-pressed:border-zinc-950 aria-pressed:ring-3 aria-pressed:ring-zinc-950/8 hover:border-zinc-400"
  type="button"
  onclick={onselect}
  aria-pressed={selected}
  bind:this={button}
>
  <span class="text-sm font-semibold md:text-base">{session.label}</span>
  <span class="text-xs text-zinc-500 md:hidden">
    {session.drivers.length}
    / {MAX_DRIVERS}{nextUp ? ' · next' : ''}
  </span>
  <span class="hidden text-xs text-zinc-500 md:inline">
    {session.drivers.length}
    / {MAX_DRIVERS} drivers{nextUp ? ' · Next up' : ''}
  </span>
</button>
