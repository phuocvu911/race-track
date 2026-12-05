<script lang="ts">
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import { countdown, formatTime } from '../lib/countdown.js'
  import { race } from '../lib/socket.svelte.js'

  const NO_TIME = '––:––'

  const time = $derived.by(() => {
    const s = race.state
    if (!s || race.updatedAt === null) return NO_TIME
    const session = s.activeSession
    if (session?.status === 'active')
      return countdown(race.updatedAt + s.remainingMs) ?? NO_TIME
    if (session?.status === 'finished') return '00:00'
    if (s.upcomingSession) return formatTime(s.raceDurationMs)
    return NO_TIME
  })

  const counting = $derived(
    race.state?.activeSession?.status === 'active' && time !== '00:00',
  )

  /** Not counting while offline: a race could have started without us hearing. A running clock stays right offline, so it doesn't pulse. */
  const pulse = $derived(race.connection !== 'connected' && !counting)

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
