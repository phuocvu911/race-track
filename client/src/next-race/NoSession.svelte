<script lang="ts">
  import EmptyCard from '../lib/components/display/EmptyCard.svelte'
  import { connectionLost, isStale } from '../lib/connection.js'
  import { race } from '../lib/socket.svelte.js'
</script>

{#if race.state === null}
  <EmptyCard
    offline
    title="No connection"
    body="The driver list will show up as soon as we’re connected."
  />
{:else if connectionLost()}
  <EmptyCard
    offline
    title="Connection lost"
    body="The driver list will show up as soon as we reconnect."
  />
{:else}
  <EmptyCard
    dimmed={isStale()}
    title="No upcoming sessions"
    body="The next session shows up here as soon as it’s booked."
  />
{/if}
