<script lang="ts">
  import { CARS } from '../../lib/race.js'
  import { race } from '../../lib/socket.svelte.js'

  /** The cars booked in the next race, as on the Next Race screen. */
  const taken = $derived(
    new Set(race.state?.upcomingSession?.drivers.map((d) => d.carNumber)),
  )
</script>

<!-- The next race's cars, live: booked ones show their number, open ones are dashed. -->
<span class="size-full @container grid grid-cols-4 grid-rows-2 gap-1.5 p-3.5">
  {#each CARS as car}
    {#if taken.has(car)}
      <span
        class="grid place-items-center rounded bg-zinc-900 font-mono font-bold text-zinc-100 text-[7.5cqw]"
        >{car}</span
      >
    {:else}
      <span class="rounded border border-dashed border-zinc-700"></span>
    {/if}
  {/each}
</span>
