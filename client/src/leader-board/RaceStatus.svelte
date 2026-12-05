<script lang="ts">
  import { countdown } from '../lib/countdown.js'
  import CheckeredFlag from '../lib/icons/CheckeredFlag.svelte'
  import { MODE } from '../lib/modes.js'
  import { race } from '../lib/socket.svelte.js'
  import type { Mode } from '../lib/types.js'

  /** Hazard is `yellow-400` here, not `MODE`'s `yellow-500`: the board is dark and seen from afar. */
  const DOTS: Record<Exclude<Mode, 'finished'>, string> = {
    safe: 'bg-green-600',
    hazard: 'bg-yellow-400',
    danger: 'bg-red-600',
  }

  const mode = $derived(race.state?.mode ?? 'danger')
  const stale = $derived(race.connection !== 'connected')

  const time = $derived.by(() => {
    const s = race.state
    if (s?.activeSession?.status !== 'active' || race.updatedAt === null)
      return '00:00'
    return countdown(race.updatedAt + s.remainingMs) ?? '00:00'
  })

  /** Grey once it stops, and while offline: the clock keeps going from the last end time we heard, which may be out of date. */
  const live = $derived(time !== '00:00' && !stale)
</script>

<div class="flex flex-col items-end gap-1.5">
  <span
    class={[
      'flex items-center gap-3 h-7.5 text-[1.625rem] font-semibold uppercase tracking-widest',
      stale ? 'text-zinc-400' : 'text-zinc-50',
    ]}
  >
    <span class="sr-only">Flag:</span>
    {#if stale}
      <span
        class="size-4.75 rounded-full bg-zinc-600"
        aria-hidden="true"
      ></span>
      Offline
    {:else if mode === 'finished'}
      <CheckeredFlag class="size-7.25 shrink-0" />
      Finish
    {:else}
      <span
        class="size-4.75 shrink-0 rounded-full {DOTS[mode]}"
        aria-hidden="true"
      ></span>
      {MODE[mode].word}
    {/if}
  </span>
  <span
    class={[
      'font-mono font-bold text-8xl leading-[0.9] tracking-[-0.03em] tabular-nums',
      live ? 'text-zinc-50' : 'text-zinc-500',
    ]}
    role="timer"
    aria-live="off"
    aria-label="Time left {time}"
    >{time}</span
  >
</div>
