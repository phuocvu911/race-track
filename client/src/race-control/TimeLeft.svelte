<script lang="ts">
  import { countdown } from '../lib/countdown.js'
  import { canSend, race } from '../lib/socket.svelte.js'

  type Place = 'card' | 'panel'

  interface Props {
    /** `card`: its own card above the mode controls, phone only. `panel`: the top of the side panel, tablet and up. */
    place: Place
  }
  let { place }: Props = $props()

  const PLACE: Record<Place, { box: string; time: string }> = {
    card: {
      box: 'flex-none py-3.5 px-4.5 bg-white border border-zinc-200 rounded-2xl shadow-xs md:hidden',
      time: 'text-5xl',
    },
    panel: {
      box: 'pt-1 pb-5 mb-4 border-b border-zinc-200',
      time: 'text-6xl lg:text-7xl',
    },
  }

  /**
   * Counts down on this device from the last update; the server finishes the race itself when it reaches zero.
   * It keeps counting while disconnected, since the race goes on, but greyed out as an estimate until the next update.
   */
  const time = $derived(
    countdown(
      race.state && race.updatedAt !== null
        ? race.updatedAt + race.state.remainingMs
        : undefined,
    ) ?? '00:00',
  )
</script>

<div class={['flex flex-col gap-1', PLACE[place].box]}>
  <span class="text-xs font-semibold uppercase tracking-widest text-zinc-500">
    Time left
  </span>
  <span
    role="timer"
    class={[
      'font-mono font-bold leading-none tracking-tighter tabular-nums transition-colors',
      PLACE[place].time,
      !canSend() && 'text-zinc-400',
    ]}
  >
    {time}
  </span>
</div>
