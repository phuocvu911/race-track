import { clock } from './clock.svelte.js'
import { race } from './socket.svelte.js'

/** How long the connection may be down before a display says so outright, instead of only "Reconnecting…". */
const LOST_AFTER_MS = 8000

/** No state yet, and still inside the first connection's grace period. Reactive when read in markup or `$derived`, like the others here. */
export function isConnecting(): boolean {
  return (
    race.state === null &&
    (race.connection === 'idle' || race.connection === 'connecting')
  )
}

/** Has state, but the connection dropped: what's on screen may be out of date. */
export function isStale(): boolean {
  return race.state !== null && race.connection !== 'connected'
}

/** Whether the connection has been down long enough to call it lost. */
export function connectionLost(): boolean {
  return (
    race.disconnectedAt !== null &&
    clock.now - race.disconnectedAt >= LOST_AFTER_MS
  )
}
