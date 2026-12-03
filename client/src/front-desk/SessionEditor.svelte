<script lang="ts">
  import { flip } from 'svelte/animate'
  import { prefersReducedMotion } from 'svelte/motion'
  import { CARS, MAX_DRIVERS } from '../lib/race.js'
  import { canSend } from '../lib/socket.svelte.js'
  import type { Session } from '../lib/types.js'
  import AddDriverForm from './AddDriverForm.svelte'
  import DeleteSessionButton from './DeleteSessionButton.svelte'
  import DriverRow from './DriverRow.svelte'
  import type { Toast } from './toast.js'

  interface Props {
    /** The upcoming session being edited. FrontDesk recreates this component (`{#key}`) when another session is selected, so typed text and errors don't carry over. */
    session: Session
    /** The first upcoming session, the next one on track. */
    nextUp: boolean
    /** Called when the session should be deleted (with undo). */
    ondelete: () => void
    /** Shows the page's undo toast. */
    ontoast: (toast: Toast) => void
    /** Makes the current toast's change final, after a change without its own toast. */
    onchange: () => void
  }
  let { session, nextUp, ondelete, ontoast, onchange }: Props = $props()

  const driverByCar = $derived(
    new Map(session.drivers.map((d) => [d.carNumber, d])),
  )
  /** One row per car, in car order: the driver on it, or none when it's open. */
  const rows = $derived(
    CARS.map((car) => ({ car, driver: driverByCar.get(car) })),
  )
</script>

<section
  class="bg-white border border-zinc-200 rounded-2xl shadow-xs p-5 flex flex-col gap-6 md:p-6"
>
  <div class="flex items-start justify-between gap-3">
    <div class="flex flex-col gap-0.5">
      <h1 class="text-xl font-semibold md:text-2xl">{session.label}</h1>
      <span class="text-sm text-zinc-500">
        {session.drivers.length}
        of
        {MAX_DRIVERS}
        cars{nextUp ? ' · next on track' : ''}</span
      >
    </div>
    <DeleteSessionButton
      sessionId={session.id}
      label={session.label}
      driverCount={session.drivers.length}
      {nextUp}
      {ondelete}
    />
  </div>
  <AddDriverForm {session} {ontoast} />
  <div class="flex flex-col">
    <div
      class="flex gap-3.5 pb-2 border-b border-zinc-200 text-xs font-semibold uppercase tracking-widest text-zinc-500"
    >
      <span class="w-10">Car</span>
      Driver
    </div>
    <ul>
      <!--
        Keyed by driver (open cars by their number), not by car: when a driver moves or two swap,
        their row is the same item in a new place, and `flip` slides it there.
      -->
      {#each rows as { car, driver } (driver?.id ?? `open-${car}`)}
        <li
          class={[
            'flex items-center gap-3.5 h-14 bg-white border-b border-zinc-100 last:border-b-0',
            !canSend() && 'opacity-50',
          ]}
          animate:flip={{
            duration: prefersReducedMotion.current ? 0 : 250,
          }}
        >
          {#if driver}
            <DriverRow
              {driver}
              drivers={session.drivers}
              sessionId={session.id}
              {ontoast}
              {onchange}
            />
          {:else}
            <span
              class="flex-none grid place-items-center w-10 h-8 rounded-lg border border-dashed border-zinc-300 text-zinc-400 font-mono font-semibold"
            >
              {car}
            </span>
            <span class="text-sm text-zinc-400">Open</span>
          {/if}
        </li>
      {/each}
    </ul>
  </div>
</section>
