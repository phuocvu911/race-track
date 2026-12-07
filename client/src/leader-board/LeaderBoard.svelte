<script lang="ts">
  import DisplayFootnote from '../lib/components/display/DisplayFootnote.svelte'
  import DisplayTitle from '../lib/components/display/DisplayTitle.svelte'
  import DisplayHeader from '../lib/components/header/DisplayHeader.svelte'
  import Skeleton from '../lib/components/Skeleton.svelte'
  import { isConnecting, isStale } from '../lib/connection.js'
  import { race } from '../lib/socket.svelte.js'
  import CommentaryNote from './CommentaryNote.svelte'
  import CommentaryToggle from './CommentaryToggle.svelte'
  import CompanionNarrator from './CompanionNarrator.svelte'
  import { canSpeak } from './commentary.svelte.js'
  import NoResults from './NoResults.svelte'
  import RaceStatus from './RaceStatus.svelte'
  import Standings from './Standings.svelte'

  const connecting = $derived(isConnecting())
  const stale = $derived(isStale())

  /** The race on the board: the running one, or the last one until the next starts. */
  const session = $derived(race.state?.activeSession ?? null)

  /** Only ever a name: the session on the board, else the next one, else the track. */
  const title = $derived(
    session?.label ??
      race.state?.upcomingSession?.label ??
      'Beachside Racetrack',
  )

  const message = $derived.by(() => {
    const next = race.state?.upcomingSession
    if (!session) return 'Want to race? Book a session at the front desk.'
    if (session.status === 'ended')
      return next
        ? `Results are in · ${next.label} is up next`
        : 'Results are in · thanks for racing with us today'
    return 'Ranked by fastest lap · updates live'
  })
</script>

{#snippet commentaryToggle()}
  <CommentaryToggle />
{/snippet}

<CompanionNarrator />

<div class="h-dvh flex flex-col">
  <DisplayHeader
    display="leader-board"
    actions={canSpeak ? commentaryToggle : undefined}
  />
  <main class="flex-1 min-h-0 flex flex-col gap-9 pt-14 px-18 pb-11">
    <header
      class={[
        'flex items-end justify-between gap-10 transition-[filter,opacity] duration-300 motion-reduce:transition-none',
        stale && 'grayscale opacity-50',
      ]}
    >
      <DisplayTitle eyebrow="Leaderboard" {title} />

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

    <DisplayFootnote {message} staleSubject={session ? 'Standings' : undefined}>
      {#snippet end()}
        <CommentaryNote />
      {/snippet}
    </DisplayFootnote>
  </main>
</div>
