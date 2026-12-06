<script lang="ts">
  import { LoaderCircle } from '@lucide/svelte'
  import type { Snippet } from 'svelte'
  import { clock } from '../../clock.svelte.js'
  import { connectionLost, isStale } from '../../connection.js'
  import { race } from '../../socket.svelte.js'

  interface Props {
    /** What to say while connected. */
    message: string
    /** What may be out of date while reconnecting, e.g. "Standings"; leave out when nothing is listed. */
    staleSubject?: string
    /** Shown at the right end, e.g. the Leaderboard's commentary note; push it there with `ml-auto`. */
    end?: Snippet
  }

  let { message, staleSubject, end }: Props = $props()

  const stale = $derived(isStale())

  const text = $derived.by(() => {
    if (race.state === null) return 'Connecting…'
    // Once it's lost, the card in the middle says it's out of date.
    if (stale)
      return staleSubject && !connectionLost()
        ? `${staleSubject} may be out of date · last updated`
        : 'Last updated'
    return message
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
    {text}
    {#if stale}
      <!-- Off, or it would be read out every second. -->
      <span aria-live="off">{ago}</span>
    {/if}
  </span>
  {@render end?.()}
</footer>
