import { clock } from './clock.svelte.js'
import { clearKey, type UnlockedStation, unlockedStations } from './session.js'
import type { StaffRole } from './stations.js'

/** `sessionStorage` isn't reactive, so this is read again after keys change. */
let saved = $state(unlockedStations())

/** Locked from Home, but their keys are kept until the undo time is over. */
let pending = $state<StaffRole[]>([])

/** Hides pending locks right away, and keys that expire while the page is open. */
const unlocked = $derived(
  saved.filter((s) => !pending.includes(s.role) && s.expiresAt > clock.now),
)

/** The stations Home shows as unlocked (the lock menu and the staff cards), and the ones waiting for Undo. */
export const locks = {
  get unlocked(): UnlockedStation[] {
    return unlocked
  },
  get pending(): StaffRole[] {
    return pending
  },
}

/**
 * Deletes the pending stations' keys for real. Uses `clearKey`, not `lock()`: Home's socket is already public.
 * The keys are read again before `pending` is emptied, so the stations don't flash back.
 */
export function commitLocks() {
  pending.forEach((role) => clearKey(role))
  saved = unlockedStations()
  pending = []
}

/** Locks these stations until Undo; an earlier pending lock is committed first. */
export function lockStations(roles: StaffRole[]) {
  if (pending.length > 0) commitLocks()
  pending = roles
}

/** Cancels the pending lock. The keys were never deleted, so the stations come back. */
export function undoLocks() {
  pending = []
}
