import { clock } from '../lib/clock.svelte.js'
import { race } from '../lib/socket.svelte.js'

/** How long the connection may be down before the board says so outright, instead of only "Reconnecting…". */
const LOST_AFTER_MS = 8000

/** Whether the connection has been down long enough to call it lost. Reactive when read in markup or `$derived`. */
export function connectionLost(): boolean {
  return (
    race.disconnectedAt !== null &&
    clock.now - race.disconnectedAt >= LOST_AFTER_MS
  )
}
