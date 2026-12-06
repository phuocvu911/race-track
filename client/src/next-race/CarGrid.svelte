<script lang="ts">
  import { flip } from 'svelte/animate'
  import { cubicOut } from 'svelte/easing'
  import { prefersReducedMotion } from 'svelte/motion'
  import ConnectionLostCard from '../lib/components/display/ConnectionLostCard.svelte'
  import Skeleton from '../lib/components/Skeleton.svelte'
  import { connectionLost, isStale } from '../lib/connection.js'
  import { CARS } from '../lib/race.js'
  import { popIn, popOut } from '../lib/transitions.js'
  import type { Driver } from '../lib/types.js'
  import CarCard from './CarCard.svelte'

  interface Props {
    /** `null` while connecting: placeholder cards show instead. */
    drivers: Driver[] | null
    /** Shorter cards, to make room for the paddock banner. */
    compact?: boolean
  }

  let { drivers, compact = false }: Props = $props()

  const stale = $derived(isStale())
  const lost = $derived(connectionLost())

  /** In car order, so screen readers read the cards in the order they're shown. */
  const seated = $derived(
    drivers ? [...drivers].sort((a, b) => a.carNumber - b.carNumber) : [],
  )

  const padding = $derived(compact ? 'py-5.5 px-7' : 'py-7 px-8')

  /** A car's place in the 4 × 2 grid. Inline styles, since Tailwind can't build classes from a number. */
  function column(car: number) {
    return String(((car - 1) % 4) + 1)
  }
  function row(car: number) {
    return String(Math.floor((car - 1) / 4) + 1)
  }

  /** Svelte's flip, with the card lifted (on top, with a shadow) while it glides to its new car. */
  function glide(node: Element, rects: { from: DOMRect; to: DOMRect }) {
    const motion = flip(node, rects, {
      duration: prefersReducedMotion.current ? 0 : 400,
      easing: cubicOut,
    })
    return {
      ...motion,
      css: (t: number, u: number) =>
        `${motion.css?.(t, u) ?? ''}; z-index: 1; box-shadow: 0 24px 48px rgb(0 0 0 / ${0.5 * Math.sin(Math.PI * t)})`,
    }
  }

  /** Name placeholders vary in width so the cards don't look identical. */
  const SKELETON_NAMES = [
    'w-[62%]',
    'w-[48%]',
    'w-[70%]',
    'w-[54%]',
    'w-[66%]',
    'w-[44%]',
    'w-[58%]',
    'w-[50%]',
  ]
</script>

<section class="flex-1 min-h-0 flex" aria-busy={drivers === null}>
  <!-- Every car keeps its place, in the same order as the Lap-line Tracker, so drivers find theirs by number. -->
  <ul
    class={[
      'flex-1 min-h-0 grid grid-cols-4 grid-rows-2 gap-5 transition-[filter,opacity] duration-300 motion-reduce:transition-none',
      stale && 'grayscale opacity-50',
    ]}
    aria-label="Drivers and cars"
  >
    {#if drivers === null}
      {#each SKELETON_NAMES as name}
        <li
          class="min-w-0 min-h-0 py-7 px-8 rounded-3xl flex flex-col border border-zinc-800 bg-zinc-900"
          aria-hidden="true"
        >
          <Skeleton class="w-14 h-6 rounded-md" />
          <Skeleton class="mt-3 w-30 h-40 rounded-2xl" />
          <Skeleton class="mt-auto {name} h-10 rounded-xl" />
        </li>
      {/each}
    {:else}
      <!-- Every car has an open bay underneath; a driver's card covers its own, and leaves it showing while it moves. -->
      {#each CARS as car (car)}
        <li
          class={[
            'min-w-0 min-h-0 rounded-3xl flex flex-col border-[1.5px] border-dashed border-zinc-700 text-zinc-600',
            padding,
          ]}
          style:grid-column={column(car)}
          style:grid-row={row(car)}
          aria-hidden="true"
        >
          <CarCard {car} {compact} />
        </li>
      {/each}
      {#each seated as driver (driver.id)}
        <li
          class={[
            'min-w-0 min-h-0 rounded-3xl flex flex-col border border-zinc-800 bg-zinc-900',
            padding,
          ]}
          style:grid-column={column(driver.carNumber)}
          style:grid-row={row(driver.carNumber)}
          aria-label="Car {driver.carNumber}, {driver.name}"
          animate:glide
          in:popIn
          out:popOut
        >
          <CarCard car={driver.carNumber} name={driver.name} {compact} />
        </li>
      {/each}
    {/if}
  </ul>
  {#if lost}
    <ConnectionLostCard
      message="The driver list can’t be updated right now. It’ll catch up as soon as we reconnect."
    />
  {/if}
</section>
