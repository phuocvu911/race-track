import { clock } from './clock.svelte.js'
import { race } from './socket.svelte.js'

/** How long the connection may be down before the displays fade and say "Reconnecting…", so a short blip doesn't flash. */
const STALE_AFTER_MS = 2000

/** How long the connection may be down before a display says so outright, with the "Connection lost" card. */
const LOST_AFTER_MS = 8000

/** No state yet, and still inside the first connection's grace period. Reactive when read in markup or `$derived`, like the others here. */
export function isConnecting(): boolean {
  return (
    race.state === null &&
    (race.connection === 'idle' || race.connection === 'connecting')
  )
}

/** Has state, but the connection has been down for a moment: what's on screen may be out of date. */
export function isStale(): boolean {
  return (
    race.state !== null &&
    race.disconnectedAt !== null &&
    clock.now - race.disconnectedAt >= STALE_AFTER_MS
  )
}

/** Whether the connection has been down long enough to call it lost. */
export function connectionLost(): boolean {
  return (
    race.disconnectedAt !== null &&
    clock.now - race.disconnectedAt >= LOST_AFTER_MS
  )
}
