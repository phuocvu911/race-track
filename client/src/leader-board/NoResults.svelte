<script lang="ts">
  import { WifiOff } from '@lucide/svelte'
  import { race } from '../lib/socket.svelte.js'
  import { connectionLost } from './connection.js'

  /** Never got a state: the first connection failed. */
  const unreachable = $derived(race.state === null)
  const lost = $derived(connectionLost())
  const next = $derived(race.state?.upcomingSession ?? null)

  const body = $derived(
    unreachable
      ? 'Standings will show up as soon as we’re connected.'
      : lost
        ? 'Standings will show up as soon as we reconnect.'
        : next
          ? `${next.label} is up next. Lap times show up here as soon as it starts.`
          : 'No sessions are scheduled right now.',
  )
</script>

<section
  class="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 text-center rounded-3xl border border-zinc-800 bg-zinc-900"
  role="status"
>
  {#if unreachable || lost}
    <WifiOff class="size-16 text-zinc-500" />
  {/if}
  <span class="text-[3.5rem] font-semibold tracking-[-0.02em]">
    {unreachable
      ? 'No connection'
      : lost
        ? 'Connection lost'
        : 'No results yet'}
  </span>
  <span class="text-[1.75rem] text-zinc-400">{body}</span>
</section>
