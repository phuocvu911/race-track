<script lang="ts">
  import { CARS } from '../lib/race.js'
  import type { Session } from '../lib/types.js'
  import CarTile from './CarTile.svelte'
  import OpenCar from './OpenCar.svelte'

  interface Props {
    /** The session on the track, or the next one up (its cars are shown but not racing yet). */
    session: Session
    /** A blocked tile was pressed. */
    onblocked: () => void
    /** The server turned a tap down. */
    onreject: (car: number, reason: string) => void
  }
  let { session, onblocked, onreject }: Props = $props()
</script>

<!--
  Every car number keeps its slot, with or without a driver, so the observer always finds a car in the same place.
  Portrait (phone, tablet held upright): 2 × 4. Landscape: 4 × 2. The tiles stretch to fill the space.
-->
<div
  class="flex-1 min-h-0 grid gap-2.5 portrait:grid-cols-2 portrait:grid-rows-4 landscape:grid-cols-4 landscape:grid-rows-2 md:gap-3"
>
  {#each CARS as car (car)}
    {@const driver = session.drivers.find((d) => d.carNumber === car)}
    {#if driver}
      <CarTile
        {driver}
        racing={session.status !== 'upcoming'}
        {onblocked}
        {onreject}
      />
    {:else}
      <OpenCar {car} />
    {/if}
  {/each}
</div>
