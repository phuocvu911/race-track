<script lang="ts">
  import Header from '../lib/components/header/Header.svelte'
  import StaffGate from '../lib/components/StaffGate.svelte'
  import { race } from '../lib/socket.svelte.js'
  import type { StaffRole } from '../lib/stations.js'
  import type { SessionStatus } from '../lib/types.js'
  import CarGrid from './CarGrid.svelte'
  import FlagBand from './FlagBand.svelte'
  import LastTapBar from './LastTapBar.svelte'
  import NoRaceMessage from './NoRaceMessage.svelte'
  import NoSessions from './NoSessions.svelte'

  const role: StaffRole = 'lap-line-tracker'

  /** The session on the track (racing, or finished with cars still coming in), else the next one up; `null` when there's none. */
  const session = $derived.by(() => {
    const onTrack = race.state?.activeSession
    if (onTrack?.status === 'active' || onTrack?.status === 'finished')
      return onTrack
    return race.state?.upcomingSession ?? null
  })

  /** The heading's word after the session label, and the hint beside it (tablet and up). */
  const HEADINGS: Record<
    Exclude<SessionStatus, 'ended'>,
    { word: string; hint: string }
  > = {
    upcoming: { word: 'Up next', hint: 'Cars for the next race' },
    active: { word: 'On track', hint: 'Tap a car as it crosses the line' },
    finished: { word: 'Finished', hint: 'Keep tapping cars as they come in' },
  }

  /** Only there while the session is up next; a blocked press while offline mid-race has no message to flash. */
  let message = $state<ReturnType<typeof NoRaceMessage>>()
  /** Only there while racing or finished. */
  let bar = $state<ReturnType<typeof LastTapBar>>()

  const heading = $derived(
    session && session.status !== 'ended' ? HEADINGS[session.status] : null,
  )
</script>

<!-- Exactly one screen tall: the car grid stretches to fill whatever is left, and the page never scrolls. -->
<div class="h-dvh flex flex-col">
  <Header {role} />
  <StaffGate {role}>
    <main
      class="flex-1 min-h-0 w-full max-w-480 mx-auto flex flex-col gap-2.5 px-4 pt-3 pb-4 md:gap-3.5 md:px-8 md:pt-5 md:pb-6 lg:gap-4 lg:pt-6 lg:pb-8"
    >
      <!-- The race flag is always on top, so the observer always knows the track's state; Danger between races. -->
      {#if race.state}
        <FlagBand />
      {/if}
      {#if session && heading}
        <div class="flex items-baseline justify-between gap-3">
          <h1
            class="text-xs font-semibold uppercase tracking-widest text-zinc-600 md:text-sm"
          >
            {`${session.label} · ${heading.word}`}
          </h1>
          <span class="hidden text-sm text-zinc-500 md:inline">
            {heading.hint}
          </span>
        </div>
        <CarGrid
          {session}
          onblocked={() => message?.nudge()}
          onreject={(car, reason) => bar?.reject(car, reason)}
        />
        {#if session.status === 'upcoming'}
          <NoRaceMessage bind:this={message} {session} />
        {:else}
          <LastTapBar bind:this={bar} {session} />
        {/if}
      {:else if race.state}
        <!-- Not before the first state arrives: no session yet then just means we don't know. -->
        <NoSessions />
      {/if}
    </main>
  </StaffGate>
</div>
