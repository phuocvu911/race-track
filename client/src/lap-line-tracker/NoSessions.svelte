<script lang="ts">
  import { race } from '../lib/socket.svelte.js'

  /** The race that was just ended, if any: it stays the board's session until the next race starts. */
  const ended = $derived(
    race.state?.activeSession?.status === 'ended'
      ? race.state.activeSession
      : null,
  )
</script>

<section
  role="status"
  class="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 p-8 text-center bg-white border border-zinc-200 rounded-2xl shadow-xs"
>
  {#if ended}
    <p class="text-sm font-semibold text-zinc-600">{ended.label} has ended.</p>
  {/if}
  <h1 class="font-display text-2xl font-semibold">No upcoming sessions</h1>
  <p class="max-w-105 text-sm leading-normal text-zinc-500">
    Sessions are created at Front Desk. The next one shows up here as soon as it
    exists.
  </p>
</section>
