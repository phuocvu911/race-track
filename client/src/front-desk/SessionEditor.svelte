<script lang="ts">
  import { GripVertical } from '@lucide/svelte'
  import { flushSync } from 'svelte'
  import { flip } from 'svelte/animate'
  import { prefersReducedMotion } from 'svelte/motion'
  import { MediaQuery } from 'svelte/reactivity'
  import { CARS, MAX_DRIVERS } from '../lib/race.js'
  import { canSend } from '../lib/socket.svelte.js'
  import type { Session } from '../lib/types.js'
  import AddDriverForm from './AddDriverForm.svelte'
  import DeleteSessionButton from './DeleteSessionButton.svelte'
  import DriverRow from './DriverRow.svelte'
  import { type MoveContext, moveDriver, swapDrivers } from './driverMoves.js'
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

  // Drag and drop, desktop only (a mouse): drop a driver on an open car to move them, on another driver to swap.
  // Touch screens and keyboards use the car menu instead.
  const hasMouse = new MediaQuery('(hover: hover) and (pointer: fine)')
  const canDrag = $derived(hasMouse.current && canSend())
  /** The car of the driver being dragged, and of the row under the pointer. */
  let dragCar = $state<number | null>(null)
  let overCar = $state<number | null>(null)

  const moves: MoveContext = $derived({
    sessionId: session.id,
    drivers: () => session.drivers,
    ontoast,
  })

  /** The card the pointer carries while dragging; the browser's own image would be a screenshot of the page around the row. */
  let ghost = $state<HTMLElement>()
  let ghostDriver = $state<{ car: number; name: string } | null>(null)
  /** Room around the card, so its shadow isn't cut off in the drag image. */
  const GHOST_PADDING = 12

  function onDragStart(e: DragEvent, car: number) {
    const row = e.currentTarget as HTMLElement
    const driver = driverByCar.get(car)
    // Not while the row is being renamed or its car menu is open.
    if (!driver || row.querySelector('input, [aria-expanded="true"]')) {
      e.preventDefault()
      return
    }
    const rect = row.getBoundingClientRect()
    // The browser copies the drag image right now, so the card has to show this driver already.
    flushSync(() => {
      ghostDriver = { car, name: driver.name }
    })
    if (e.dataTransfer && ghost) {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', String(car))
      // Keeps the card under the pointer where the row was grabbed; the card is narrower than the row,
      // so a grab further right holds it by its right end.
      const cardWidth = ghost.offsetWidth - 2 * GHOST_PADDING
      e.dataTransfer.setDragImage(
        ghost,
        Math.max(0, Math.min(e.clientX - rect.left, cardWidth - 8)) +
          GHOST_PADDING,
        e.clientY - rect.top + GHOST_PADDING,
      )
    }
    // A moment later, so the browser takes the drag image before the row fades.
    setTimeout(() => (dragCar = car), 0)
  }

  function onDragOver(e: DragEvent, car: number) {
    if (dragCar === null) return
    // Allows the drop here.
    e.preventDefault()
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move'
    overCar = car
  }

  function onDrop(e: DragEvent, car: number) {
    e.preventDefault()
    const from = dragCar
    dragCar = null
    overCar = null
    if (from === null || from === car) return
    const driver = driverByCar.get(from)
    const other = driverByCar.get(car)
    if (!driver) return
    if (other) swapDrivers(moves, driver, other)
    else moveDriver(moves, driver, car)
  }

  function onDragEnd() {
    dragCar = null
    overCar = null
  }
</script>

<section
  class="bg-white border border-zinc-200 rounded-2xl shadow-xs p-5 flex flex-col gap-6 md:p-6"
>
  <div class="flex items-start justify-between gap-3">
    <div class="flex flex-col gap-0.5">
      <h1 class="font-display text-xl font-semibold md:text-2xl">
        {session.label}
      </h1>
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
        {@const target = dragCar !== null && overCar === car && dragCar !== car}
        <li
          class={[
            'group/row relative flex items-center gap-3.5 h-14 border-b border-zinc-100 last:border-b-0 transition-[background-color,opacity] duration-150',
            target ? '-mx-2 px-2 rounded-xl bg-zinc-50' : 'bg-white',
            !canSend() && 'opacity-50',
            dragCar === car && 'opacity-40',
            // Stretches the drop area over the card's side padding, so a drop beside a row lands on it.
            canDrag && [
              'before:absolute before:inset-y-0 before:right-full before:w-5 md:before:w-6',
              'after:absolute after:inset-y-0 after:left-full after:w-5 md:after:w-6',
            ],
            driver &&
              canDrag &&
              'cursor-grab active:cursor-grabbing has-[input]:cursor-auto',
          ]}
          draggable={driver && canDrag ? 'true' : undefined}
          ondragstart={(e) => onDragStart(e, car)}
          ondragover={(e) => onDragOver(e, car)}
          ondrop={(e) => onDrop(e, car)}
          ondragend={onDragEnd}
          animate:flip={{
            duration: prefersReducedMotion.current ? 0 : 250,
          }}
        >
          {#if target}
            <span
              class="absolute right-13 top-1/2 -translate-y-1/2 px-2.5 py-1 rounded-full bg-zinc-950 text-white text-xs font-medium whitespace-nowrap pointer-events-none"
            >
              {driver ? `Swap with ${driver.name}` : 'Move here'}
            </span>
          {/if}
          {#if driver && canDrag}
            <!-- Shows on hover that the row can be dragged; the whole row is the handle. -->
            <span
              class="absolute -left-5.5 top-1/2 -mt-3.5 grid place-items-center w-5 h-7 rounded-md text-zinc-400 opacity-0 transition-opacity duration-120 group-hover/row:opacity-100 group-has-[input]/row:hidden"
              aria-hidden="true"
            >
              <GripVertical class="size-3.5" />
            </span>
          {/if}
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

<!-- The drag image: off screen, only there for the browser to copy when a drag starts. -->
<div
  class="fixed top-0 left-0 -translate-x-full pointer-events-none"
  style:padding="{GHOST_PADDING}px"
  aria-hidden="true"
  bind:this={ghost}
>
  {#if ghostDriver}
    <!-- Compact, so it doesn't cover the "Move here" / "Swap with …" label on the right of the row under it. -->
    <div
      class="flex items-center gap-3 w-max max-w-64 h-12 pl-2 pr-4 rounded-xl border border-zinc-200 bg-white shadow-lg"
    >
      <span
        class="flex-none grid place-items-center w-10 h-8 rounded-lg bg-zinc-950 text-white font-mono font-semibold"
      >
        {ghostDriver.car}
      </span>
      <span class="min-w-0 font-medium truncate">{ghostDriver.name}</span>
    </div>
  {/if}
</div>
