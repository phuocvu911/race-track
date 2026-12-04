<script lang="ts">
  import { ArrowRight, Undo2 } from '@lucide/svelte'
  import { clock } from '../lib/clock.svelte.js'
  import { canSend, emit, race } from '../lib/socket.svelte.js'
  import type { Session } from '../lib/types.js'

  interface Props {
    /** The session on the track, racing or finished. */
    session: Session
  }
  let { session }: Props = $props()

  const crossings = $derived(session.crossings ?? [])
  const last = $derived(crossings.at(-1))
  /** The last crossing is that car's newest, so its lap is the car's lap count. */
  const lastLap = $derived(
    last && session.drivers.find((d) => d.carNumber === last.carNumber)?.laps,
  )

  /**
   * How long ago the last crossing was. Each part stays on one clock: the device's for the time since this snapshot arrived,
   * the server's for how long before the snapshot the crossing happened. Ticks with `clock.now`.
   */
  const ago = $derived.by(() => {
    if (!last || !race.state || race.updatedAt === null) return ''
    const ms = clock.now - race.updatedAt + (race.state.serverNow - last.at)
    const s = Math.floor(ms / 1000)
    if (s < 1) return 'just now'
    if (s < 60) return `${s}s ago`
    return `${Math.floor(s / 60)}m ago`
  })

  /** How long a turned-down tap's reason stays in the bar. */
  const REJECTED_MS = 4000

  /** The last tap the server turned down, shown instead of the last tap for a few seconds. */
  let rejected = $state<{ car: number; reason: string } | null>(null)
  let rejectedTimer: ReturnType<typeof setTimeout> | undefined

  /** Shows why a tap wasn't recorded; another one restarts the 4 s. */
  export function reject(car: number, reason: string) {
    rejected = { car, reason }
    clearTimeout(rejectedTimer)
    rejectedTimer = setTimeout(() => (rejected = null), REJECTED_MS)
  }

  $effect(() => () => clearTimeout(rejectedTimer))

  let chip = $state<HTMLSpanElement>()
  /** How many crossings the bar has seen, to tell a new tap (flash) from an Undo or the first render (no flash). */
  let seen = -1

  $effect(() => {
    const count = crossings.length
    if (seen !== -1 && count > seen) {
      // A tap went through, so an older rejection is out of date.
      rejected = null
      // Same timing as the tile's flash: blue, then settles back to the black chip.
      const blue = { backgroundColor: 'var(--color-blue-600)' }
      chip?.animate([blue, { ...blue, offset: 0.4 }], {
        duration: 900,
        easing: 'ease-out',
      })
    }
    seen = count
  })

  let undoing = $state(false)
  /** Undo walks back one tap at a time; a double click mustn't take back two. */
  const noUndo = $derived(!last || !canSend() || undoing)

  async function undo() {
    if (noUndo) return
    undoing = true
    await emit('observer:undo-lap', {})
    undoing = false
  }
</script>

<div
  class="flex-none min-h-19 flex items-center justify-between gap-3 py-2.5 pr-2.5 pl-4 bg-white border border-zinc-200 rounded-2xl shadow-xs md:h-19 md:gap-4 md:py-0 md:pr-3.5 md:pl-5"
>
  <div role="status" class="flex-1 min-w-0 flex flex-col gap-1.25">
    <span
      class={[
        'text-xs font-semibold uppercase tracking-widest whitespace-nowrap',
        rejected ? 'text-red-700' : 'text-zinc-500',
      ]}
    >
      {rejected ? 'Tap not recorded' : 'Last tap'}
      {#if last && !rejected}
        <span
          aria-hidden="true"
          class="font-medium normal-case tracking-normal text-zinc-400"
        >
          · {ago}
        </span>
      {/if}
    </span>
    {#if rejected}
      <span class="flex items-center gap-2.5 min-w-0">
        <span
          class="flex-none grid place-items-center w-10 h-8 rounded-lg bg-red-700 font-mono text-sm font-semibold text-white"
        >
          <span class="sr-only">Car</span>
          {rejected.car}
        </span>
        <span class="min-w-0 truncate text-sm font-medium text-red-700">
          {rejected.reason}
        </span>
      </span>
    {:else if last}
      <span class="flex items-center gap-2.5">
        <span
          bind:this={chip}
          class="flex-none grid place-items-center w-10 h-8 rounded-lg bg-zinc-950 font-mono text-sm font-semibold text-white"
        >
          <span class="sr-only">Car</span>
          {last.carNumber}
        </span>
        <ArrowRight aria-hidden="true" class="size-4.5 text-zinc-400" />
        <span
          class="flex-none py-1.25 px-2.5 rounded-lg bg-zinc-100 font-mono font-semibold"
        >
          Lap {lastLap}
        </span>
      </span>
    {:else}
      <span class="h-8 flex items-center text-sm text-zinc-500">
        No taps yet this session.
      </span>
    {/if}
  </div>

  <button
    type="button"
    onclick={undo}
    aria-disabled={noUndo}
    aria-label={last ? `Undo last tap, car ${last.carNumber}` : 'Undo last tap'}
    class="flex-none flex items-center gap-2 h-12 px-3.5 rounded-xl border border-zinc-200 bg-white shadow-xs text-sm font-medium cursor-pointer outline-none transition-colors duration-150 not-aria-disabled:hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 aria-disabled:opacity-50 aria-disabled:cursor-not-allowed md:px-4"
  >
    <Undo2 aria-hidden="true" class="size-4" />
    Undo
  </button>
</div>
