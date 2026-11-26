import type { StaffRole } from './socket.svelte.js'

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

/** Remembers an accepted key for this tab until it expires. */
export function saveKey(role: StaffRole, key: string): void {
  const saved: SavedKey = { key, expiresAt: Date.now() + KEY_TTL_MS }
  try {
    sessionStorage.setItem(storageKey(role), JSON.stringify(saved))
  } catch {
    // Storage unavailable (full, disabled or private mode): the key just isn't remembered.
  }
}

/** The saved key for this station, or `null` if there's none, it's expired or it's unreadable; bad entries are removed. */
export function loadKey(role: StaffRole): string | null {
  const item = storageKey(role)
  try {
    const raw = sessionStorage.getItem(item)
    if (raw === null) return null

    const data: unknown = JSON.parse(raw)
    if (!isSavedKey(data) || data.expiresAt < Date.now()) {
      clearKey(role)
      return null
    }

    return data.key
  } catch {
    clearKey(role)
    return null
  }
}

/** Forgets the saved key for this station. */
export function clearKey(role: StaffRole): void {
  try {
    sessionStorage.removeItem(storageKey(role))
  } catch {
    // Storage unavailable: there's nothing to remove.
  }
}
