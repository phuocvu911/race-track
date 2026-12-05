<script lang="ts">
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import Skeleton from '../lib/components/Skeleton.svelte'
  import { race } from '../lib/socket.svelte.js'
  import Footnote from './Footnote.svelte'
  import NoResults from './NoResults.svelte'
  import RaceStatus from './RaceStatus.svelte'
  import Standings from './Standings.svelte'

  /** No state yet, and still inside the first connection's grace period. */
  const connecting = $derived(
    race.state === null &&
      (race.connection === 'idle' || race.connection === 'connecting'),
  )

  /** The race on the board: the running one, or the last one until the next starts. */
  const session = $derived(race.state?.activeSession ?? null)

  /** Only ever a name: the session on the board, else the next one, else the track. */
  const title = $derived(
    session?.label ??
      race.state?.upcomingSession?.label ??
      'Beachside Racetrack',
  )
</script>

<div class="h-dvh flex flex-col">
  <DisplayHeader display="leader-board" />
  <main class="flex-1 min-h-0 flex flex-col gap-9 pt-14 px-18 pb-11">
    <header class="flex items-end justify-between gap-10">
      <div class="flex flex-col gap-2.5 min-w-0">
        <span
          class="text-[1.625rem] font-semibold uppercase tracking-widest text-zinc-400"
          >Leaderboard</span
        >
        {#if connecting}
          <Skeleton class="w-115 h-20 rounded-2xl" />
        {:else}
          <h1
            class="text-[5rem] font-semibold leading-none tracking-[-0.02em] truncate"
          >
            {title}
          </h1>
        {/if}
      </div>

      {#if connecting}
        <div class="flex flex-col items-end gap-2.5" aria-hidden="true">
          <Skeleton class="w-37.5 h-7.5 rounded-xl" />
          <Skeleton class="w-72.5 h-21.5 rounded-2xl" />
        </div>
      {:else if session}
        <RaceStatus />
      {/if}
    </header>

    {#if connecting}
      <Standings drivers={null} />
    {:else if session}
      <Standings drivers={session.drivers} />
    {:else}
      <NoResults />
    {/if}

    <Footnote />
  </main>
</div>
