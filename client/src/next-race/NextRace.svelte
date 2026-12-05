<script lang="ts">
  import DisplayFootnote from '../lib/components/display/DisplayFootnote.svelte'
  import DisplayTitle from '../lib/components/display/DisplayTitle.svelte'
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import Skeleton from '../lib/components/Skeleton.svelte'
  import { isConnecting, isStale } from '../lib/connection.js'
  import { race } from '../lib/socket.svelte.js'
  import CarGrid from './CarGrid.svelte'
  import NoSession from './NoSession.svelte'
  import PaddockBanner from './PaddockBanner.svelte'

  const connecting = $derived(isConnecting())
  const stale = $derived(isStale())

  /** The next race to run. Once a race starts, it moves on to the one after. */
  const session = $derived(race.state?.upcomingSession ?? null)
  const booked = $derived((session?.drivers.length ?? 0) > 0)

  /** The last race was ended, so this session's drivers should get ready. Stays until their race starts. */
  const paddock = $derived(
    booked && race.state?.activeSession?.status === 'ended',
  )
</script>

<div class="h-dvh flex flex-col">
  <DisplayHeader display="next-race" />
  <main class="flex-1 min-h-0 flex flex-col gap-9 pt-14 px-18 pb-11">
    <header class="flex items-end justify-between gap-10">
      <DisplayTitle
        eyebrow="Next race"
        title={session?.label ?? 'Beachside Racetrack'}
      />

      {#if connecting}
        <Skeleton class="w-140 h-8.5 mb-1.5 rounded-xl" />
      {:else if stale}
        <span
          class="flex items-center gap-3 h-7.5 mb-1.5 text-[1.625rem] font-semibold uppercase tracking-widest text-zinc-400"
        >
          <span
            class="size-4.75 rounded-full bg-zinc-600"
            aria-hidden="true"
          ></span>
          Offline
        </span>
      {:else if session}
        <span class="pb-1.5 text-[1.75rem] text-zinc-400 whitespace-nowrap">
          {booked
            ? 'Find your name to see your car'
            : 'Names show up here as they’re booked'}
        </span>
      {/if}
    </header>

    {#if paddock}
      <PaddockBanner />
    {/if}

    {#if connecting}
      <CarGrid drivers={null} />
    {:else if session}
      <CarGrid drivers={session.drivers} compact={paddock} />
    {:else}
      <NoSession />
    {/if}

    <DisplayFootnote
      message={booked
        ? 'Not on the list? Ask at the front desk.'
        : 'Want to race? Book a session at the front desk.'}
      staleSubject={session ? 'Driver list' : undefined}
    />
  </main>
</div>
