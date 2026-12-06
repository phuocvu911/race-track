<script lang="ts">
  import Checkers from '../lib/components/Checkers.svelte'
  import { MODE } from '../lib/modes.js'
  import type { Mode } from '../lib/types.js'

  interface Props {
    mode: Mode
    /** The race is in this mode. */
    pressed: boolean
    /** Commands can't be sent; the button stays focusable but does nothing. */
    disabled: boolean
    /** Checker squares across the Finish card's short side. */
    across: number
    onclick: () => void
  }
  let { mode, pressed, disabled, across, onclick }: Props = $props()

  const word = $derived(mode === 'finished' ? 'Finish' : MODE[mode].word)

  /**
   * Each card's flag and word colour. Hazard is brighter than `MODE`'s yellow, which looks dull on a card this big.
   * Finish's word is white because its word sits on a black tag, not on the checkers.
   */
  const COLORS: Record<Mode, string> = {
    safe: 'bg-green-600 text-white',
    hazard: 'bg-yellow-400 text-zinc-950',
    danger: 'bg-red-600 text-white',
    finished: 'bg-white text-white',
  }
</script>

<!-- The whole card is the flag, with its word bottom left. The current mode has a dark edge; the others are faded. -->
<button
  type="button"
  {onclick}
  aria-pressed={pressed}
  aria-disabled={disabled}
  class={[
    'relative flex items-end justify-start min-h-0 py-3.5 px-4 rounded-2xl overflow-hidden text-left cursor-pointer transition-[opacity,box-shadow,filter] duration-150 not-aria-pressed:opacity-55 not-aria-pressed:not-aria-disabled:hover:opacity-75 aria-pressed:inset-ring-3 aria-pressed:inset-ring-zinc-950 aria-pressed:ring-4 aria-pressed:ring-zinc-950/12 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-600 aria-disabled:cursor-not-allowed aria-disabled:grayscale md:py-4.5 md:px-5.5',
    COLORS[mode],
  ]}
>
  {#if mode === 'finished'}
    <Checkers {across} />
  {/if}
  <span
    class={[
      'relative font-display text-2xl font-bold leading-tight md:text-3xl',
      mode === 'finished' &&
        'inline-flex -mb-1 -ml-2.5 pt-0.5 px-2.5 pb-1 rounded-lg bg-zinc-950',
    ]}
  >
    {word}
  </span>
</button>
