<script lang="ts">
  import { Play } from '@lucide/svelte'
  import { canSend, emit } from '../lib/socket.svelte.js'
  import type { Session } from '../lib/types.js'
  import DriverList from './DriverList.svelte'

  interface Props {
    /** The next session, not started yet. */
    session: Session
  }
  let { session }: Props = $props()

  const id = $props.id()
  let starting = $state(false)
  let error = $state<string | null>(null)
  /** How many blocked clicks so far; each one flashes the explanation again. */
  let flashes = $state(0)

  /** Why Start can't be used right now, or `null` when it can. */
  const why = $derived(
    !canSend()
      ? 'Reconnecting… Start is paused until the connection is back.'
      : session.drivers.length === 0
        ? 'Add at least one driver at Front Desk to start.'
        : null,
  )

  /**
   * Start sits where End session was, and this card replaces it the moment the session ends. Clicks this soon after it
   * appears are the tail of a double tap on End session, not a decision to start the next race before the briefing.
   */
  const IGNORE_CLICKS_MS = 1000
  const shownAt = Date.now()

  /** Start stays focusable while blocked (`aria-disabled`), so a click points at the reason instead of doing nothing. */
  async function start() {
    if (Date.now() - shownAt < IGNORE_CLICKS_MS) return
    if (why) {
      flashes++
      return
    }
    if (starting) return
    starting = true
    error = null
    const res = await emit('safety:start-race', {})
    if (!res.ok) error = res.error
    starting = false
  }
</script>

<!--
  Phone: a card with the drivers to brief, and Start below it. Tablet and desktop: one card, the drivers are in the side panel.
  From tablet up, the button sits at the card's exact middle (two equal rows around it), the same spot as End session on the finished panel.
-->
<section
  aria-labelledby="{id}-title"
  class="flex-1 min-h-0 flex flex-col gap-3 md:grid md:grid-rows-[1fr_auto_1fr] md:gap-6 md:p-9 md:bg-white md:border md:border-zinc-200 md:rounded-2xl md:shadow-xs lg:p-10"
>
  <div
    class="flex-1 min-h-0 overflow-auto flex flex-col pt-4.5 px-5 pb-1.5 bg-white border border-zinc-200 rounded-2xl shadow-xs md:flex-none md:self-end md:overflow-visible md:p-0 md:bg-transparent md:border-0 md:rounded-none md:shadow-none"
  >
    <span class="text-xs font-semibold uppercase tracking-widest text-zinc-500">
      Up next
    </span>
    <h1
      id="{id}-title"
      class="mt-1 mb-3 font-display text-3xl font-semibold tracking-tight md:mt-1.5 md:mb-0 md:text-5xl"
    >
      {session.label}
    </h1>
    <div class="pt-2 border-t border-zinc-200 md:hidden">
      <DriverList {session} />
    </div>
  </div>

  <button
    type="button"
    onclick={start}
    aria-disabled={why !== null}
    aria-describedby={why ? `${id}-why` : undefined}
    class="flex-none flex items-center justify-center gap-2.5 w-full h-16 rounded-xl bg-zinc-950 text-white text-lg font-semibold cursor-pointer outline-none transition-colors duration-150 not-aria-disabled:hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-zinc-950/25 aria-disabled:opacity-40 aria-disabled:cursor-not-allowed md:h-18"
  >
    <Play class="size-5" fill="currentColor" />
    Start race
  </button>

  {#if error}
    <p
      role="alert"
      class="-mt-1 text-center text-sm text-red-600 md:mt-0 md:text-left"
    >
      {error}
    </p>
  {:else if why}
    <!-- Keyed so every blocked click restarts the flash. -->
    {#key flashes}
      <p
        id="{id}-why"
        class={[
          'self-center -mt-1 px-1.5 rounded-md text-center text-sm leading-normal text-zinc-500 md:self-start md:mt-0 md:-ml-1.5 md:text-left',
          flashes > 0 && 'animate-flash',
        ]}
      >
        {why}
      </p>
    {/key}
  {:else}
    <p class="-mt-1 text-center text-sm text-zinc-500 md:mt-0 md:text-left">
      Flag turns <b class="font-semibold text-zinc-950">Safe</b> and the timer
      starts.
    </p>
  {/if}
</section>
