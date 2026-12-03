<script lang="ts">
  import { CircleAlert } from '@lucide/svelte'
  import { untrack } from 'svelte'
  import {
    CARS,
    type DriverField,
    MAX_DRIVERS,
    MAX_NAME_LENGTH,
    validateDriver,
  } from '../lib/race.js'
  import { canSend, emit } from '../lib/socket.svelte.js'
  import type { Session } from '../lib/types.js'
  import CarPicker from './CarPicker.svelte'
  import type { Toast } from './toast.js'

  interface Props {
    /** The upcoming session the driver is added to. */
    session: Session
    /** Shows the page's undo toast. */
    ontoast: (toast: Toast) => void
  }
  let { session, ontoast }: Props = $props()

  const takenCars = $derived(new Set(session.drivers.map((d) => d.carNumber)))
  const openCars = $derived(CARS.filter((c) => !takenCars.has(c)))
  const firstFreeCar = $derived(openCars[0] ?? null)
  let pickedCar = $state<number | null>(null)
  const car = $derived(
    pickedCar !== null && !takenCars.has(pickedCar) ? pickedCar : firstFreeCar,
  )
  const full = $derived(car === null)
  /** No connection: changes are paused until it's back. */
  const offline = $derived(!canSend())
  /** Nothing can be added right now: no free car, or no connection. */
  const locked = $derived(full || offline)
  let name = $state('')

  let adding = $state(false)
  /** What went wrong, and which input it belongs to: `server` when it's neither the name nor the car. */
  let error = $state<{ field: DriverField | 'server'; message: string } | null>(
    null,
  )
  /** The car that was rejected; the tile keeps showing it in red until the car menu is opened or the name changes. */
  let rejectedCar = $state<number | null>(null)

  function clearError() {
    error = null
    rejectedCar = null
  }

  /** The car the tile showed before it changed under the receptionist, for the roll animation. */
  let rollFrom = $state<number | null>(null)
  let rollTimer: ReturnType<typeof setTimeout> | undefined
  /** Plain variables: the effect below compares against them, but must not rerun when they change. */
  let shownCar: number | null = null
  let pickedByHand = false

  // Rolls the tile whenever the car changes without the receptionist picking it (it was taken, or a lower one became free),
  // since that's the car Add will use. Picking a car, or this form's own add, doesn't roll.
  // `.pre` runs before the page updates, so `rollFrom` is set by the time the tile swaps its number.
  $effect.pre(() => {
    const now = car
    const before = shownCar
    shownCar = now
    if (pickedByHand) {
      pickedByHand = false
      return
    }
    if (before === null || now === null || now === before) return
    if (untrack(() => adding)) return
    rollFrom = before
    clearTimeout(rollTimer)
    rollTimer = setTimeout(() => (rollFrom = null), 3000)
  })

  /** Picks a car by hand; picking the picked one again goes back to the automatic one (the next open car). */
  function pickCar(next: number) {
    const nextPicked = next === pickedCar ? null : next
    // Only flag it when the tile will actually change; otherwise the flag would wrongly skip the next roll.
    if ((nextPicked ?? firstFreeCar) !== car) pickedByHand = true
    pickedCar = nextPicked
  }

  async function addDriver() {
    if (adding) return
    const draft = { name: name.trim(), carNumber: car }
    const invalid = validateDriver(session.drivers, draft)
    if (invalid || draft.carNumber === null) {
      error = invalid
      return
    }
    adding = true
    clearError()
    const res = await emit('frontdesk:save-driver', {
      sessionId: session.id,
      name: draft.name,
      carNumber: draft.carNumber,
    })
    adding = false
    if (!res.ok) {
      // The server sends the new state before it replies, so checking again shows what changed in the meantime
      // (e.g. someone took the car). If nothing did, it's a server or connection problem.
      error = validateDriver(session.drivers, draft) ?? {
        field: 'server',
        message: `Couldn’t add ${draft.name}.`,
      }
      if (error.field === 'car') rejectedCar = draft.carNumber
      return
    }
    name = ''
    pickedCar = null
    showAddedToast(draft.name, draft.carNumber)
  }

  /**
   * "… added to car …" with Undo, like the board. As a new toast it also ends the previous one,
   * so an older Undo can't clash with this driver (e.g. re-adding a removed driver with the same name).
   */
  function showAddedToast(driverName: string, carNumber: number) {
    // The server doesn't return the new id, but its broadcast arrives first, and the car is unique in the session.
    const driverId = session.drivers.find((d) => d.carNumber === carNumber)?.id
    ontoast({
      kind: 'added',
      text: `${driverName} added to car ${carNumber}.`,
      short: `${driverName} added to car ${carNumber}`,
      sessionId: session.id,
      undo: driverId
        ? async () => {
            const res = await emit('frontdesk:delete-driver', {
              sessionId: session.id,
              driverId,
            })
            if (!res.ok) {
              ontoast({ kind: 'error', text: `Couldn’t remove ${driverName}.` })
            }
          }
        : undefined,
    })
  }
</script>

<div class="flex flex-col gap-2">
  <label class="text-sm font-medium" for="driver">Add a driver</label>
  <form
    class="relative flex items-center gap-3.5"
    onsubmit={(e) => {
      e.preventDefault()
      addDriver()
    }}
  >
    <CarPicker
      car={rejectedCar ?? car}
      options={openCars}
      heading="Pick a car"
      menuLabel="Pick a car"
      label={full ? 'No open cars' : `Car ${rejectedCar ?? car}. Pick a car`}
      tooltip="Pick a car"
      tooltipSide="bottom"
      picked={pickedCar !== null && pickedCar === car}
      {rollFrom}
      invalid={error?.field === 'car'}
      disabled={offline}
      onopen={clearError}
      onpick={pickCar}
    />
    <div
      class={[
        'flex-1 min-w-0 flex items-center gap-2 h-12 pl-3 pr-1.5 md:h-10 md:pr-1.25 rounded-xl border bg-white shadow-xs transition-[box-shadow,border-color]',
        error?.field === 'name'
          ? 'border-red-700 ring-3 ring-red-700/12'
          : 'border-zinc-200 focus-within:border-zinc-950 focus-within:ring-3 focus-within:ring-zinc-950/10',
        locked && 'opacity-60',
      ]}
    >
      <input
        class="flex-1 min-w-0 outline-none"
        id="driver"
        type="text"
        oninput={clearError}
        bind:value={name}
        maxlength={MAX_NAME_LENGTH}
        disabled={locked}
        placeholder="Driver’s name"
        autocomplete="off"
        enterkeyhint="done"
        aria-describedby="driver-help"
        aria-invalid={error?.field === 'name'}
      />
      <button
        class="flex-none h-9 min-w-14 px-3.5 md:h-7 md:min-w-12 md:px-2.5 rounded-lg bg-zinc-950 text-white text-sm font-medium cursor-pointer transition-colors enabled:hover:bg-zinc-800 disabled:bg-zinc-100 disabled:text-zinc-400 disabled:cursor-default"
        type="submit"
        disabled={locked || adding || !name.trim() || rejectedCar !== null}
      >
        Add
      </button>
    </div>
  </form>
  <p
    id="driver-help"
    role="status"
    class={[
      'flex items-start gap-1.5 text-sm',
      error ? 'text-red-700' : 'text-zinc-500',
    ]}
  >
    {#if error}
      <CircleAlert class="flex-none mt-0.5 size-4" />
      <span>
        {error.message}
        {#if error.field === 'server'}
          <button
            class="font-semibold underline underline-offset-2 cursor-pointer"
            type="button"
            onclick={addDriver}
          >
            Try again
          </button>
        {/if}
      </span>
    {:else if offline}
      Changes are paused until the connection is back.
    {:else if full}
      Session is full: all {MAX_DRIVERS} cars have a driver.
    {:else}
      <!-- Touch screens have no hover tooltip on the car tile, so the hint is spelled out. -->
      <span class="hidden [@media(hover:none)]:inline">
        Tap the number to change the car.
      </span>
    {/if}
  </p>
</div>
