<script lang="ts" module>
  /** The message's id, so the dimmed car tiles can point at it (`aria-describedby`). */
  export const NO_RACE_ID = 'no-race-message'
</script>

<script lang="ts">
  import { Timer } from '@lucide/svelte'
  import { race } from '../lib/socket.svelte.js'
  import type { Session } from '../lib/types.js'

  interface Props {
    /** The next session, not started yet. */
    session: Session
  }
  let { session }: Props = $props()

  /** The race that was just ended, if any: it stays the board's session until the next race starts. */
  const ended = $derived(
    race.state?.activeSession?.status === 'ended'
      ? race.state.activeSession
      : null,
  )

  const title = $derived(
    ended ? `${ended.label} has ended.` : 'No race running',
  )
  const body = $derived(
    ended
      ? `No race running. ${session.label} is next; the buttons unlock when Race Control starts the race.`
      : `${session.label} is next. The buttons unlock when Race Control starts the race.`,
  )

  /** How many blocked presses so far; each one replays the flash. */
  let nudges = $state(0)

  /** Flashes the message blue, to point at why a pressed tile did nothing. */
  export function nudge() {
    nudges++
  }
</script>

<!-- Takes the last-tap bar's place while no race is running, in the same white bar. -->
<div
  class="flex-none min-h-19 flex items-center py-2.5 pr-2.5 pl-4 bg-white border border-zinc-200 rounded-2xl shadow-xs md:h-19 md:py-0 md:pr-3.5 md:pl-5"
>
  <!-- Keyed so every blocked press rebuilds it and the flash plays again; nothing in here can have focus. -->
  {#key nudges}
    <div
      id={NO_RACE_ID}
      role="status"
      class="flex items-center gap-3.5 min-w-0"
    >
      <span
        aria-hidden="true"
        class={[
          'flex-none grid place-items-center size-9 rounded-xl bg-zinc-100 text-zinc-600 md:size-10',
          nudges > 0 && 'animate-nudge-icon',
        ]}
      >
        <Timer class="size-4.5" />
      </span>
      <!-- Title and body each have their own colour, so each one flashes. -->
      <span class="flex flex-col gap-0.5 min-w-0">
        <span class={['font-semibold', nudges > 0 && 'animate-nudge']}>
          {title}
        </span>
        <span
          class={[
            'text-sm leading-snug text-zinc-500',
            nudges > 0 && 'animate-nudge',
          ]}
        >
          {body}
        </span>
      </span>
    </div>
  {/key}
</div>
