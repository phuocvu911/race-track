import type { StaffRole } from './stations.js'
import { STAFF_ROLES } from './stations.js'

/** How long a saved key stays valid without use. */
const KEY_TTL_MS = 30 * 60_000

/** What's stored for each unlocked station. */
type SavedKey = { key: string; expiresAt: number }

function storageKey(role: StaffRole) {
  return `race-track:key:${role}`
}

/** Whether a value read from storage has the shape of a SavedKey. */
function isSavedKey(data: unknown): data is SavedKey {
  return (
    typeof data === 'object' &&
    data !== null &&
    'key' in data &&
    typeof data.key === 'string' &&
    'expiresAt' in data &&
    typeof data.expiresAt === 'number'
  )
}

/** Remembers an accepted key for this tab until it expires; returns when that is. */
export function saveKey(role: StaffRole, key: string): number {
  const saved: SavedKey = { key, expiresAt: Date.now() + KEY_TTL_MS }
  try {
    sessionStorage.setItem(storageKey(role), JSON.stringify(saved))
  } catch {
    // Storage unavailable (full, disabled or private mode): the key just isn't remembered.
  }
  return saved.expiresAt
}

/** Restarts the station's time to expiry after it's used; returns the new expiry, or `null` if the key is gone or has expired. */
export function touchKey(role: StaffRole): number | null {
  const saved = loadSaved(role)
  return saved === null ? null : saveKey(role, saved.key)
}

/** The saved entry for this station, or `null` if there's none, it's expired or it's unreadable; bad entries are removed. */
function loadSaved(role: StaffRole): SavedKey | null {
  const item = storageKey(role)
  try {
    const raw = sessionStorage.getItem(item)
    if (raw === null) return null

    const data: unknown = JSON.parse(raw)
    if (!isSavedKey(data) || data.expiresAt < Date.now()) {
      clearKey(role)
      return null
    }

    return data
  } catch {
    clearKey(role)
    return null
  }
}

/** The saved key for this station, or `null` if there's none, it's expired or it's unreadable. */
export function loadKey(role: StaffRole): string | null {
  return loadSaved(role)?.key ?? null
}

/** A station unlocked in this tab, and when its saved key expires. */
export type UnlockedStation = { role: StaffRole; expiresAt: number }

/** The stations with a valid saved key in this tab, in the order of `STAFF_ROLES`. */
export function unlockedStations(): UnlockedStation[] {
  const unlocked: UnlockedStation[] = []
  STAFF_ROLES.forEach((role) => {
    const saved = loadSaved(role)
    if (saved !== null) unlocked.push({ role, expiresAt: saved.expiresAt })
  })
  return unlocked
}

/** Forgets the saved key for this station. */
export function clearKey(role: StaffRole): void {
  try {
    sessionStorage.removeItem(storageKey(role))
  } catch {
    // Storage unavailable: there's nothing to remove.
  }
}
