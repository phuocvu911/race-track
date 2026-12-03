import { validateDriver } from '../lib/race.js'
import { emit } from '../lib/socket.svelte.js'
import type { Driver } from '../lib/types.js'
import type { Toast } from './toast.js'

/** What a move or swap needs from the page. Used by the row's car menu and by drag and drop. */
export interface MoveContext {
  sessionId: string
  /** The session's drivers right now (a getter: after a reply they may have changed). */
  drivers: () => Driver[]
  /** Shows the page's undo toast. */
  ontoast: (toast: Toast) => void
}

/** Moves a driver to an open car right away; Undo moves them back. */
export async function moveDriver(
  { sessionId, drivers, ontoast }: MoveContext,
  driver: Driver,
  to: number,
) {
  // Copied now: after the move the driver's row shows another car, but Undo still needs these.
  const { id: driverId, name, carNumber: from } = driver
  const res = await emit('frontdesk:save-driver', {
    sessionId,
    driverId,
    name,
    carNumber: to,
  })
  if (!res.ok) {
    // The new state is already here, so this shows whether someone took the car in the meantime.
    const after = validateDriver(drivers(), { name, carNumber: to, driverId })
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

/** Swaps two drivers' cars right away; Undo swaps them back (swapping again). */
export async function swapDrivers(
  { sessionId, ontoast }: MoveContext,
  driver: Driver,
  other: Driver,
) {
  const { name } = driver
  const { name: otherName } = other
  const payload = { sessionId, driverId: driver.id, otherDriverId: other.id }
  const res = await emit('frontdesk:swap-drivers', payload)
  if (!res.ok) {
    ontoast({ kind: 'error', text: `Couldn’t swap ${name} and ${otherName}.` })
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
        ontoast({ kind: 'error', text: 'Couldn’t swap them back.' })
      }
    },
  })
}
