<script lang="ts">
  import { WifiOff } from '@lucide/svelte'
  import { flip } from 'svelte/animate'
  import { backOut, cubicIn } from 'svelte/easing'
  import { prefersReducedMotion } from 'svelte/motion'
  import { fade, scale } from 'svelte/transition'
  import Skeleton from '../lib/components/Skeleton.svelte'
  import { MAX_DRIVERS } from '../lib/race.js'
  import type { Driver } from '../lib/types.js'
  import { connectionLost } from './connection.js'
  import StandingsRow from './StandingsRow.svelte'
  import { standings } from './standings.js'

  interface Props {
    /** `null` while connecting: placeholder rows show instead. */
    drivers: Driver[] | null
  }

  let { drivers }: Props = $props()

  const ranked = $derived(drivers ? standings(drivers) : [])
  const lost = $derived(connectionLost())

  /** With reduced motion the card only fades, without growing or shrinking. */
  const pop = $derived(prefersReducedMotion.current ? 1 : 0.9)

  /** Name placeholders vary in width so the rows don't look like stripes. */
  const SKELETON_NAMES = [
    'w-[46%]',
    'w-[38%]',
    'w-[52%]',
    'w-[34%]',
    'w-[44%]',
    'w-[40%]',
    'w-[50%]',
    'w-[36%]',
  ]
</script>

<section
  class="relative flex-1 min-h-0 flex flex-col rounded-3xl border border-zinc-800 bg-zinc-900 overflow-hidden"
  aria-label="Standings"
  aria-busy={drivers === null}
>
  <div
    class={[
      'grid grid-cols-standings items-center h-16 px-9 border-b border-zinc-800 text-xl font-semibold uppercase tracking-widest text-zinc-400 transition-opacity duration-300',
      lost && 'opacity-30',
    ]}
  >
    <span>Pos</span>
    <span>Car</span>
    <span>Driver</span>
    <span class="text-right">Lap</span>
    <span class="text-right">Fastest lap</span>
  </div>
  <!-- Rows are sized for MAX_DRIVERS, so a small race keeps the same row height. A style, not `grid-rows-8`, so it follows the constant: Tailwind can't build a class from it. -->
  <ol
    class={[
      'flex-1 min-h-0 grid transition-opacity duration-300',
      lost && 'opacity-30',
    ]}
    style:grid-template-rows="repeat({MAX_DRIVERS}, minmax(0, 1fr))"
  >
    {#if drivers === null}
      {#each SKELETON_NAMES as name}
        <li
          class="grid grid-cols-standings items-center px-9 border-t border-zinc-800 first:border-t-0"
        >
          <Skeleton class="size-9 rounded-lg" />
          <Skeleton class="w-22 h-15 rounded-xl" />
          <Skeleton class="{name} h-8.5 rounded-xl" />
          <Skeleton class="justify-self-end w-11 h-8.5 rounded-xl" />
          <Skeleton class="justify-self-end w-50 h-8.5 rounded-xl" />
        </li>
      {/each}
    {:else}
      {#each ranked as driver, i (driver.id)}
        {@const position = driver.fastestLapMs === null ? null : i + 1}
        <!-- Opaque, so a row sliding past another covers it instead of mixing their text. -->
        <li
          class={[
            'grid grid-cols-standings items-center px-9 border-t border-zinc-800 first:border-t-0',
            position === 1 ? 'bg-zinc-800' : 'bg-zinc-900',
          ]}
          animate:flip={{ duration: prefersReducedMotion.current ? 0 : 500 }}
        >
          <StandingsRow {driver} {position} />
        </li>
      {/each}
    {/if}
  </ol>
  {#if lost}
    <div
      class="absolute inset-0 flex items-center justify-center"
      transition:fade={{ duration: 200 }}
    >
      <div
        in:scale={{ start: pop, duration: 350, easing: backOut }}
        out:scale={{ start: pop, duration: 150, easing: cubicIn }}
        class="w-205 py-12 px-14 rounded-3xl border border-zinc-800 bg-zinc-950 flex flex-col items-center gap-4 text-center shadow-2xl shadow-black/50"
        role="status"
      >
        <WifiOff class="size-14 text-zinc-400" />
        <span class="text-[3.25rem] font-semibold tracking-[-0.02em]">
          Connection lost
        </span>
        <span class="text-[1.75rem] text-zinc-400">
          Standings can’t be updated right now. They’ll catch up as soon as we
          reconnect.
        </span>
      </div>
    </div>
  {/if}
</section>
