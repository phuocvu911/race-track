<script lang="ts">
  import { Check, CircleAlert, PenLine, Trash, X } from '@lucide/svelte'
  import { tick } from 'svelte'
  import Tooltip from '../lib/components/Tooltip.svelte'
  import {
    CARS,
    type DriverError,
    type DriverErrorCode,
    MAX_NAME_LENGTH,
    validateDriver,
  } from '../lib/race.js'
  import { canSend, emit } from '../lib/socket.svelte.js'
  import type { Driver } from '../lib/types.js'
  import CarPicker from './CarPicker.svelte'
  import type { Toast } from './toast.js'

  interface Props {
    /** The driver in this row. */
    driver: Driver
    /** Everyone in the session, to check names and find the open cars. */
    drivers: Driver[]
    /** The session the driver is in; the commands need it. */
    sessionId: string
    /** Shows the page's undo toast. */
    ontoast: (toast: Toast) => void
    /** Called after a change without its own toast (a rename), so the current toast's Undo can't clash with it. */
    onchange: () => void
  }
  let { driver, drivers, sessionId, ontoast, onchange }: Props = $props()

  const id = $props.id()
  /** No connection: the row is faded and its buttons paused until it's back. */
  const offline = $derived(!canSend())
  /** The other drivers, by car, for "Swap cars with". */
  const others = $derived(
    drivers
      .filter((d) => d.id !== driver.id)
      .sort((a, b) => a.carNumber - b.carNumber),
  )
  const openCars = $derived(
    CARS.filter((c) => !drivers.some((d) => d.carNumber === c)),
  )

  let removing = $state(false)
  let editing = $state(false)
  let saving = $state(false)
  let draft = $state('')
  let editError = $state<string | null>(null)
  let input = $state<HTMLInputElement>()
  let editButton = $state<HTMLButtonElement>()

  /** The edit row's shorter wording from the board; other errors keep `validateDriver`'s text. */
  const EDIT_MESSAGES: Partial<
    Record<DriverErrorCode, (name: string) => string>
  > = {
    emptyName: () => 'A driver needs a name.',
    duplicateName: (name) => `${name} is already in this session.`,
  }

  function editMessage(error: DriverError, name: string) {
    return EDIT_MESSAGES[error.code]?.(name) ?? error.message
  }

  async function startEditing() {
    draft = driver.name
    editError = null
    editing = true
    await tick()
    input?.select()
  }

  /** Leaves the edit mode and puts focus back on the pencil, where the keyboard user was. */
  async function stopEditing() {
    editing = false
    editError = null
    await tick()
    editButton?.focus()
  }

  async function saveName() {
    if (saving) return
    const name = draft.trim()
    if (name === driver.name) {
      stopEditing()
      return
    }
    const next = { name, carNumber: driver.carNumber, driverId: driver.id }
    const invalid = validateDriver(drivers, next)
    if (invalid) {
      editError = editMessage(invalid, name)
      return
    }
    saving = true
    const res = await emit('frontdesk:save-driver', { sessionId, ...next })
    saving = false
    if (!res.ok) {
      // As when adding: the new state is already here, so checking again shows what changed in the meantime.
      const after = validateDriver(drivers, next)
      editError = after
        ? editMessage(after, name)
        : 'Couldn’t save the name. Try again.'
      return
    }
    onchange()
    stopEditing()
  }

  function onkeydown(e: KeyboardEvent) {
    // Enter also confirms a character in an input method (e.g. Japanese); that's not a save.
    if (e.isComposing) return
    if (e.key !== 'Enter' && e.key !== 'Escape') return
    // Without this, focus is back on the pencil by the time the browser acts on the key, and Enter would "click" it,
    // opening the edit mode again.
    e.preventDefault()
    if (e.key === 'Enter') saveName()
    else stopEditing()
  }

  /** Swaps cars with another driver right away; Undo swaps them back (swapping again). */
  async function swapWith(other: Driver) {
    // Copied now: after the swap this row shows the other driver's car, but Undo still needs both.
    const { id: driverId, name } = driver
    const { id: otherDriverId, name: otherName } = other
    const payload = { sessionId, driverId, otherDriverId }
    const res = await emit('frontdesk:swap-drivers', payload)
    if (!res.ok) {
      ontoast({
        kind: 'error',
        text: `Couldn’t swap ${name} and ${otherName}.`,
      })
      return
    }
    ontoast({
      kind: 'added',
      text: `${name} and ${otherName} swapped cars.`,
      short: `${name} ↔ ${otherName}`,
      sessionId,
      undo: async () => {
        const back = await emit('frontdesk:swap-drivers', payload)
        if (!back.ok) {
          ontoast({ kind: 'error', text: `Couldn’t swap them back.` })
        }
      },
    })
  }

  /** Moves the driver to another car right away; Undo moves them back. */
  async function move(to: number) {
    // Copied now: after the move this row shows another car, but Undo still needs them.
    const { id: driverId, name, carNumber: from } = driver
    const res = await emit('frontdesk:save-driver', {
      sessionId,
      driverId,
      name,
      carNumber: to,
    })
    if (!res.ok) {
      const after = validateDriver(drivers, { name, carNumber: to, driverId })
      ontoast({
        kind: 'error',
        text: after?.field === 'car' ? after.message : `Couldn’t move ${name}.`,
      })
      return
    }
    ontoast({
      kind: 'added',
      text: `${name} moved to car ${to}.`,
      short: `${name} moved to car ${to}`,
      sessionId,
      undo: async () => {
        const back = await emit('frontdesk:save-driver', {
          sessionId,
          driverId,
          name,
          carNumber: from,
        })
        if (!back.ok) {
          ontoast({ kind: 'error', text: `Couldn’t move ${name} back.` })
        }
      },
    })
  }

  /** Removes the driver right away; Undo adds them back with the same name and car. */
  async function remove() {
    if (removing) return
    // Copied now: once the delete goes through, this row and `driver` are gone, but Undo still needs them.
    const { name, carNumber } = driver
    removing = true
    const res = await emit('frontdesk:delete-driver', {
      sessionId,
      driverId: driver.id,
    })
    removing = false
    if (!res.ok) {
      ontoast({ kind: 'error', text: `Couldn’t remove ${name}.` })
      return
    }
    ontoast({
      kind: 'removed',
      text: `${name} removed from car ${carNumber}`,
      short: `${name} removed`,
      sessionId,
      undo: async () => {
        const undone = await emit('frontdesk:save-driver', {
          sessionId,
          name,
          carNumber,
        })
        // e.g. someone took the car or the name in the meantime
        if (!undone.ok) {
          ontoast({ kind: 'error', text: `Couldn’t add ${name} back.` })
        }
      },
    })
  }
</script>

<!-- The row's contents; the <li> around it is SessionEditor's, so the list can slide rows when cars change. -->
<CarPicker
  car={driver.carNumber}
  options={[driver.carNumber, ...openCars]}
  current={driver.carNumber}
  heading="Move {driver.name} to"
  menuLabel="Move {driver.name} to"
  label="Car {driver.carNumber}, {driver.name}. Move to another car"
  tooltip="Move to another car"
  tooltipSide="top"
  dark
  disabled={offline}
  onpick={move}
  swaps={others.map((d) => ({ car: d.carNumber, name: d.name }))}
  onswap={(car) => {
    const other = others.find((d) => d.carNumber === car)
    if (other) swapWith(other)
  }}
/>
{#if editing}
  <span class="relative flex flex-1 min-w-0">
    <label class="sr-only" for="{id}-name">
      Name for car {driver.carNumber}
    </label>
    <input
      class={[
        'flex-1 min-w-0 h-9 -ml-2 pl-1.75 pr-2.5 rounded-lg border bg-white font-medium outline-none ring-3',
        editError
          ? 'border-red-700 ring-red-700/12'
          : 'border-zinc-950 ring-zinc-950/10',
      ]}
      id="{id}-name"
      type="text"
      bind:value={draft}
      bind:this={input}
      oninput={() => (editError = null)}
      {onkeydown}
      maxlength={MAX_NAME_LENGTH}
      autocomplete="off"
      aria-invalid={editError !== null}
      aria-describedby={editError ? `${id}-error` : undefined}
    />
    {#if editError}
      <span
        class="absolute -left-2 top-full mt-1 z-7 flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-red-200 bg-white shadow-md text-sm text-red-700 whitespace-nowrap"
        id="{id}-error"
        role="alert"
      >
        <CircleAlert class="flex-none size-3.5" />
        {editError}
      </span>
    {/if}
  </span>
  <span class="flex-none flex items-center gap-0.5">
    <Tooltip text="Save" side="left">
      <button
        class="peer grid place-items-center size-10 md:size-9 rounded-lg text-zinc-950 cursor-pointer disabled:cursor-wait outline-none transition-colors duration-120 enabled:hover:bg-zinc-100 focus-visible:ring-3 focus-visible:ring-zinc-950/10"
        type="button"
        disabled={saving}
        onclick={saveName}
        aria-label="Save name"
      >
        <Check class="size-4" />
      </button>
    </Tooltip>
    <Tooltip text="Cancel" side="left">
      <button
        class="peer grid place-items-center size-10 md:size-9 rounded-lg text-zinc-500 cursor-pointer outline-none transition-colors duration-120 enabled:hover:bg-zinc-100 enabled:hover:text-zinc-950 focus-visible:ring-3 focus-visible:ring-zinc-950/10"
        type="button"
        onclick={stopEditing}
        aria-label="Cancel editing"
      >
        <X class="size-4" />
      </button>
    </Tooltip>
  </span>
{:else}
  <span class="flex flex-1 min-w-0 items-center gap-1">
    <span class="min-w-0 font-medium truncate">{driver.name}</span>
    <Tooltip text="Edit name" side="right">
      <button
        class="peer grid place-items-center size-7 rounded-md text-zinc-400 cursor-pointer disabled:cursor-not-allowed outline-none transition-colors duration-120 enabled:hover:bg-zinc-100 enabled:hover:text-zinc-950 focus-visible:ring-3 focus-visible:ring-zinc-950/10"
        type="button"
        disabled={offline}
        onclick={startEditing}
        aria-label="Edit {driver.name}"
        bind:this={editButton}
      >
        <PenLine class="size-3.5" />
      </button>
    </Tooltip>
  </span>
  <Tooltip text="Remove driver" side="left">
    <button
      class="peer grid place-items-center size-10 md:size-9 rounded-lg text-zinc-500 cursor-pointer disabled:cursor-not-allowed outline-none transition-colors duration-120 enabled:hover:bg-red-50 enabled:hover:text-red-700 focus-visible:ring-3 focus-visible:ring-zinc-950/10"
      type="button"
      disabled={removing || offline}
      onclick={remove}
      aria-label="Remove {driver.name}"
    >
      <Trash class="size-4" />
    </button>
  </Tooltip>
{/if}
