<script lang="ts">
  import CheckeredFlag from '../lib/icons/CheckeredFlag.svelte'
  import { MODE } from '../lib/modes.js'
  import { race } from '../lib/socket.svelte.js'

  const mode = $derived(race.state?.mode)
  /** The session on the track (racing, or finished and heading to the pits); `null` when none is. */
  const onTrack = $derived.by(() => {
    const session = race.state?.activeSession
    return session?.status === 'active' || session?.status === 'finished'
      ? session
      : null
  })
</script>

{#if onTrack}
  <!-- Phone: one line. Tablet: a fixed-width card in the strip. Desktop: full width in the list. -->
  <div
    class="flex-none flex items-center gap-2 h-13 px-3.5 rounded-xl bg-zinc-100 border border-zinc-200 md:gap-2.5 md:w-50 md:h-15 md:px-3 lg:w-auto lg:h-auto lg:py-3 lg:px-3.5"
  >
    {#if mode === 'finished'}
      <CheckeredFlag class="size-3 flex-none text-zinc-700" />
    {:else if mode}
      <span
        class="size-2 rounded-full {MODE[mode].color} flex-none"
        aria-hidden="true"
      ></span>
    {/if}
    <span class="flex flex-col gap-px">
      <span
        class="text-sm font-semibold text-zinc-700 whitespace-nowrap md:text-base"
      >
        {onTrack.label}
        · On track
      </span>
      <span class="hidden text-xs text-zinc-500 md:inline lg:hidden">
        Locked while racing
      </span>
      <span class="hidden text-xs text-zinc-500 lg:inline">
        Can’t be edited while racing
      </span>
    </span>
  </div>
{/if}
