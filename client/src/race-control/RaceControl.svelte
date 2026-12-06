<script lang="ts">
  import Header from '../lib/components/header/Header.svelte'
  import StaffGate from '../lib/components/StaffGate.svelte'
  import { race } from '../lib/socket.svelte.js'
  import type { StaffRole } from '../lib/stations.js'
  import DriverList from './DriverList.svelte'
  import ModeControls from './ModeControls.svelte'
  import NoSessions from './NoSessions.svelte'
  import OnTrackRow from './OnTrackRow.svelte'
  import RaceFinished from './RaceFinished.svelte'
  import TimeLeft from './TimeLeft.svelte'
  import UpNext from './UpNext.svelte'

  const role: StaffRole = 'race-control'

  /** The session on the track (racing, or finished and heading to the pits), else the next one up; `null` when there's none. */
  const session = $derived.by(() => {
    const onTrack = race.state?.activeSession
    if (onTrack?.status === 'active' || onTrack?.status === 'finished')
      return onTrack
    return race.state?.upcomingSession ?? null
  })
</script>

<div class="min-h-dvh flex flex-col">
  <Header {role} />
  <StaffGate {role}>
    <div
      class="flex-1 w-full max-w-640 mx-auto flex flex-col gap-3 px-4 pt-3 pb-4 md:grid md:grid-cols-[minmax(0,1fr)_300px] md:gap-6 md:p-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:p-8"
    >
      <main class="flex-1 min-h-0 flex flex-col gap-3 md:gap-3.5 lg:gap-4">
        {#if session?.status === 'upcoming'}
          <UpNext {session} />
        {:else if session?.status === 'active'}
          <TimeLeft place="card" />
          <ModeControls />
          <OnTrackRow {session} />
        {:else if session?.status === 'finished'}
          <RaceFinished />
        {:else if race.state}
          <!-- Not before the first state arrives: no session yet then just means we don't know. -->
          <NoSessions />
        {/if}
      </main>
      <aside
        class="hidden min-h-0 overflow-hidden pt-5 px-5 pb-2 bg-white border border-zinc-200 rounded-2xl shadow-xs md:flex md:flex-col"
      >
        {#if session?.status === 'active'}
          <TimeLeft place="panel" />
        {/if}
        <DriverList {session} />
      </aside>
    </div>
  </StaffGate>
</div>
