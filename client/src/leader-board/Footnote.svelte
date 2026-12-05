<script lang="ts">
  import { LoaderCircle } from '@lucide/svelte'
  import { clock } from '../lib/clock.svelte.js'
  import { race } from '../lib/socket.svelte.js'
  import { connectionLost } from './connection.js'

  const session = $derived(race.state?.activeSession ?? null)
  const next = $derived(race.state?.upcomingSession ?? null)

  /** Has state, but the connection dropped: what's on screen may be out of date. */
  const stale = $derived(race.state !== null && race.connection !== 'connected')

  const message = $derived.by(() => {
    if (race.state === null) return 'Connecting…'
    // Once it's lost, the card in the middle says the standings are out of date.
    if (stale)
      return session && !connectionLost()
        ? 'Standings may be out of date · last updated'
        : 'Last updated'
    if (!session) return 'Want to race? Book a session at the front desk.'
    if (session.status === 'ended')
      return next
        ? `Results are in · ${next.label} is up next`
        : 'Results are in · thanks for racing with us today'
    return 'Ranked by fastest lap · updates live'
  })

  const ago = $derived.by(() => {
    if (race.updatedAt === null) return ''
    const s = Math.max(0, Math.round((clock.now - race.updatedAt) / 1000))
    return s < 60 ? `${s}s ago` : `${Math.floor(s / 60)}m ago`
  })
</script>

<footer
  class="flex-none mt-auto flex items-center gap-3.5 min-h-7.5 text-2xl text-zinc-400"
  aria-live="polite"
>
  {#if race.state === null || stale}
    <LoaderCircle
      class={[
        'size-6 shrink-0 animate-spin motion-reduce:animate-none',
        stale && 'text-zinc-50',
      ]}
    />
  {/if}
  {#if stale}
    <b class="font-semibold text-zinc-50">Reconnecting…</b>
  {/if}
  <span>
    {message}
    {#if stale}
      <!-- Off, or it would be read out every second. -->
      <span aria-live="off">{ago}</span>
    {/if}
  </span>
</footer>
