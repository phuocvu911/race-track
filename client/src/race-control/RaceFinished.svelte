<script lang="ts">
  import Checkers from '../lib/components/Checkers.svelte'
  import { canSend, emit, race } from '../lib/socket.svelte.js'

  const id = $props.id()
  let ending = $state(false)
  let error = $state<string | null>(null)

  /** What happens after End session: the next session is called, or the track stays closed. */
  const after = $derived.by(() => {
    const next = race.state?.upcomingSession
    return next
      ? `${next.label} is called to the paddock next.`
      : 'No more races are queued, so the track stays on Danger.'
  })

  /** End session stays focusable while offline (`aria-disabled`), like Start; a click then does nothing. */
  async function end() {
    if (!canSend() || ending) return
    ending = true
    error = null
    const res = await emit('safety:end-race', {})
    if (!res.ok) error = res.error
    ending = false
  }
</script>

<!--
  Phone: a card with the banner and the text under it, and End session below the card. Tablet and desktop: all in one card.
  From tablet up, the button sits at the card's exact middle (two equal rows around it), the same spot as Start race on the Up next panel.
-->
<section
  aria-labelledby="{id}-title"
  class="flex-1 min-h-0 flex flex-col gap-3 md:grid md:grid-rows-[1fr_auto_1fr] md:gap-6 md:overflow-hidden md:bg-white md:border md:border-zinc-200 md:rounded-2xl md:shadow-xs"
>
  <div
    class="flex-1 min-h-0 overflow-hidden flex flex-col bg-white border border-zinc-200 rounded-2xl shadow-xs md:overflow-visible md:bg-transparent md:border-0 md:rounded-none md:shadow-none"
  >
    <div class="relative flex-none h-36">
      <Checkers across={3} />
    </div>
    <div
      class="flex flex-col gap-2 py-5.5 px-5 md:mt-auto md:pt-9 md:px-9 md:pb-0 lg:pt-10 lg:px-10"
    >
      <h1
        id="{id}-title"
        class="font-display text-3xl font-semibold tracking-tight md:text-4xl"
      >
        Race finished
      </h1>
      <p class="text-base leading-normal text-zinc-500">
        Drivers are heading to the pit lane. End the session once every car is
        in. {after}
      </p>
    </div>
  </div>

  <button
    type="button"
    onclick={end}
    aria-disabled={!canSend()}
    class="flex-none flex items-center justify-center h-16 rounded-xl bg-zinc-950 text-white text-lg font-semibold cursor-pointer outline-none transition-colors duration-150 not-aria-disabled:hover:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-zinc-950/25 aria-disabled:opacity-40 aria-disabled:cursor-not-allowed md:h-18 md:mx-9 lg:mx-10"
  >
    {ending ? 'Ending…' : 'End session'}
  </button>
  {#if error}
    <p
      role="alert"
      class="text-center text-sm text-red-700 md:mx-9 md:text-left lg:mx-10"
    >
      {error}
    </p>
  {/if}
</section>
