<script lang="ts">
  import EmptyCard from '../lib/components/display/EmptyCard.svelte'
  import { connectionLost, isStale } from '../lib/connection.js'
  import { race } from '../lib/socket.svelte.js'

  /** Never got a state: the first connection failed. */
  const unreachable = $derived(race.state === null)
  const lost = $derived(connectionLost())
  const next = $derived(race.state?.upcomingSession ?? null)
</script>

{#if unreachable}
  <EmptyCard
    offline
    title="No connection"
    body="Standings will show up as soon as we’re connected."
  />
{:else if lost}
  <EmptyCard
    offline
    title="Connection lost"
    body="Standings will show up as soon as we reconnect."
  />
{:else}
  <EmptyCard
    dimmed={isStale()}
    title="No results yet"
    body={next
      ? `${next.label} is up next. Lap times show up here as soon as it starts.`
      : 'No sessions are scheduled right now.'}
  />
{/if}
