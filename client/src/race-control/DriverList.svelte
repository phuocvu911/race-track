<script lang="ts">
  import type { Session } from '../lib/types.js'

  interface Props {
    /** The session Race Control shows; `null` when there's none. */
    session: Session | null
  }
  let { session }: Props = $props()

  const id = $props.id()

  const title = $derived(
    session && session.status !== 'upcoming' ? 'On track' : 'In the paddock',
  )

  const drivers = $derived(
    [...(session?.drivers ?? [])].sort((a, b) => a.carNumber - b.carNumber),
  )
</script>

<section aria-labelledby={id} class="flex flex-col">
  <div class="flex items-baseline justify-between pb-1">
    <h2
      {id}
      class="text-xs font-semibold uppercase tracking-widest text-zinc-500"
    >
      {title}
    </h2>
    <span class="text-sm text-zinc-500">
      {drivers.length === 1 ? '1 driver' : `${drivers.length} drivers`}
    </span>
  </div>
  {#if drivers.length === 0}
    <p class="mt-3 mb-4 text-sm leading-normal text-zinc-500">
      No drivers yet.
    </p>
  {:else}
    <ul class="flex flex-col">
      {#each drivers as driver (driver.id)}
        <li
          class="flex items-center gap-3.5 h-12 border-b border-zinc-100 last:border-b-0"
        >
          <span
            class="flex-none grid place-items-center w-10 h-8 rounded-lg bg-zinc-950 text-white font-mono font-semibold"
          >
            {driver.carNumber}
          </span>
          <span class="truncate font-medium">{driver.name}</span>
        </li>
      {/each}
    </ul>
  {/if}
</section>
