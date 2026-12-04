<script lang="ts">
  import type { Driver } from '../lib/types.js'

  interface Props {
    driver: Driver
    /** Whether the race has started; before that the tile shows no lap. */
    racing: boolean
  }
  let { driver, racing }: Props = $props()

  /** No lap until the car's first crossing, which starts lap 1. */
  const showLap = $derived(racing && driver.laps > 0)

  const label = $derived(
    !racing
      ? `Car ${driver.carNumber}, ${driver.name}. Not racing yet.`
      : `Car ${driver.carNumber}, ${driver.name}, ${showLap ? `lap ${driver.laps}` : 'not crossed yet'}. Record a lap.`,
  )
</script>

<button
  type="button"
  aria-label={label}
  class="min-w-0 min-h-0 @container-size flex flex-col justify-between py-2.5 px-3 text-left bg-white border border-zinc-200 rounded-2xl shadow-xs cursor-pointer outline-none [-webkit-tap-highlight-color:transparent] transition-[border-color,box-shadow,background-color,scale] duration-150 hover:border-zinc-400 active:bg-zinc-50 active:scale-99 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 motion-reduce:transition-none motion-reduce:active:scale-100 md:py-4 md:px-4.5"
>
  <span class="short-tile:hidden flex items-center justify-between w-full">
    <span class="text-xs font-semibold uppercase tracking-widest text-zinc-500">
      Car
    </span>
    {#if showLap}
      <span
        class="py-0.5 px-2 rounded-lg bg-zinc-100 font-mono text-xs font-semibold text-zinc-600 md:text-sm"
      >
        Lap {driver.laps}
      </span>
    {/if}
  </span>
  <span class="flex-1 min-h-0 w-full @container-size flex items-center">
    <span
      class="font-mono text-[length:min(85cqh,8rem)] font-bold leading-none tracking-tighter"
    >
      {driver.carNumber}
    </span>
  </span>
  <span
    class="short-tile:hidden truncate text-sm font-medium text-zinc-600 md:text-base"
  >
    {driver.name}
  </span>
</button>
