<script lang="ts">
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import { isStale } from '../lib/connection.js'
  import { NO_TIME, raceClock } from '../lib/countdown.js'
  import { race } from '../lib/socket.svelte.js'

  const { time, counting } = $derived(raceClock())

  /**
   * Not counting while offline (or no data yet): a race could have started without us hearing.
   * A running clock stays right offline, so it doesn't pulse. Waits out the same short grace as the other displays.
   */
  const pulse = $derived((race.state === null || isStale()) && !counting)

  const label = $derived(
    counting
      ? `Time left ${time}`
      : time === NO_TIME
        ? 'No race scheduled'
        : `Not counting, ${time}`,
  )
</script>

<div class="h-dvh flex flex-col">
  <DisplayHeader display="race-countdown" />
  <main class="flex-1 min-h-0 @container-size flex items-center justify-center">
    <h1 class="sr-only">Race countdown</h1>
    <span
      class={[
        'font-mono font-bold leading-none tracking-tighter tabular-nums text-[min(33cqw,80cqh)]',
        counting ? 'text-zinc-50' : 'text-zinc-500',
        pulse && 'animate-pulse motion-reduce:animate-none',
      ]}
      role="timer"
      aria-live="off"
      aria-label={label}
      >{time}</span
    >
  </main>
</div>
