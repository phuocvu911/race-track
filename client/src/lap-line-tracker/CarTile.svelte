<script lang="ts">
  import { STATUS_BAR_ID } from '../lib/components/header/StatusBar.svelte'
  import { canSend, emit } from '../lib/socket.svelte.js'
  import type { Driver } from '../lib/types.js'
  import { NO_RACE_ID } from './NoRaceMessage.svelte'

  interface Props {
    driver: Driver
    /** Whether the race has started; before that the tile shows no lap. */
    racing: boolean
    /** A blocked tile was pressed, so the page can point at why. */
    onblocked: () => void
    /** The server turned a tap down, with its reason. */
    onreject: (car: number, reason: string) => void
  }
  let { driver, racing, onblocked, onreject }: Props = $props()

  /** Taps can't count before the race starts or reach the server while disconnected. During Finish they still count. */
  const blocked = $derived(!racing || !canSend())
  /** What explains a blocked tile: the "No race running" message, or the connection bar. */
  const blockedBy = $derived(
    !racing ? NO_RACE_ID : !canSend() ? STATUS_BAR_ID : undefined,
  )

  /** No lap until the car's first crossing, which starts lap 1. */
  const showLap = $derived(racing && driver.laps > 0)

  const label = $derived(
    !racing
      ? `Car ${driver.carNumber}, ${driver.name}. Not racing yet.`
      : `Car ${driver.carNumber}, ${driver.name}, ${showLap ? `lap ${driver.laps}` : 'not crossed yet'}. Record a lap.`,
  )

  let tile = $state<HTMLButtonElement>()
  let number = $state<HTMLSpanElement>()

  /** Blue always means the lap was recorded, red that the server turned it down, grey that a lap was taken back. */
  const FLASH_COLORS: Record<'recorded' | 'rejected' | 'undone', string> = {
    recorded: 'var(--color-blue-600)',
    rejected: 'var(--color-red-700)',
    undone: 'var(--color-zinc-500)',
  }

  /**
   * Rings the tile and colours its number, then fades back. Uses the Web Animations API rather than a CSS class:
   * every call starts a fresh animation, so a second quick tap on the same car flashes again instead of being swallowed.
   */
  function flash(result: keyof typeof FLASH_COLORS) {
    const color = FLASH_COLORS[result]
    const timing = { duration: 900, easing: 'ease-out' }
    // Held for the first 40%, then fades back to the tile's own style (no end keyframe).
    const ring = {
      borderColor: color,
      boxShadow: `0 0 0 4px color-mix(in srgb, ${color} 28%, transparent)`,
    }
    tile?.animate([ring, { ...ring, offset: 0.4 }], timing)
    number?.animate([{ color }, { color, offset: 0.4 }], timing)
  }

  /** The driver and lap count last seen; a plain variable, so the effect below doesn't rerun when it changes. */
  let seen: { id: string; laps: number } | null = null

  // For the same driver, only Undo lowers the laps, so a drop means this car's last tap was taken back.
  // The tile is the car's, so it compares only within one driver: the next session's driver starts from 0.
  $effect(() => {
    const { id, laps } = driver
    if (seen?.id === id && laps < seen.laps) flash('undone')
    seen = { id, laps }
  })

  /** Records a crossing for this car. Each tap is sent on its own, so quick taps on several cars never wait for each other. */
  async function tap() {
    if (blocked) {
      onblocked()
      return
    }
    const res = await emit('observer:record-lap', {
      carNumber: driver.carNumber,
    })
    if (res.ok) {
      flash('recorded')
    } else {
      flash('rejected')
      onreject(driver.carNumber, res.error)
    }
  }
</script>

<button
  type="button"
  bind:this={tile}
  onclick={tap}
  aria-label={label}
  aria-disabled={blocked}
  aria-describedby={blockedBy}
  class="min-w-0 min-h-0 @container-size flex flex-col justify-between py-2.5 px-3 text-left bg-white border border-zinc-200 rounded-2xl shadow-xs cursor-pointer outline-none [-webkit-tap-highlight-color:transparent] transition-[border-color,box-shadow,background-color,scale] duration-150 not-aria-disabled:hover:border-zinc-400 not-aria-disabled:active:bg-zinc-50 not-aria-disabled:active:scale-99 aria-disabled:opacity-50 aria-disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 motion-reduce:transition-none motion-reduce:active:scale-100 md:py-4 md:px-4.5"
>
  <span class="short-tile:hidden flex items-center justify-between w-full">
    <span class="text-xs font-semibold uppercase tracking-widest text-zinc-500">
      Car
    </span>
    <!-- Always there, only hidden before the first lap: the chip is taller than "Car", and the number is sized from what's left. -->
    <span
      class={[
        'py-0.5 px-2 rounded-lg bg-zinc-100 font-mono text-xs font-semibold text-zinc-600 md:text-sm',
        !showLap && 'invisible',
      ]}
    >
      Lap {driver.laps}
    </span>
  </span>
  <span class="flex-1 min-h-0 w-full @container-size flex items-center">
    <span
      bind:this={number}
      class="font-mono text-[min(85cqh,8rem)] font-bold leading-none tracking-tighter"
    >
      {driver.carNumber}
    </span>
  </span>
  <span
    class="short-tile:hidden truncate text-sm font-medium text-zinc-600 md:text-base"
  >
    {driver.name}
  </span>
</button>
