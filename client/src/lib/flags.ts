import { race } from './socket.svelte.js'
import type { Mode } from './types.js'

/** The Race Flag screen's flags. `finished` draws the chequered flag over its white. */
export const FLAGS: Record<Mode, { name: string; color: string }> = {
  safe: { name: 'Safe', color: 'bg-green-600' },
  hazard: { name: 'Hazard', color: 'bg-yellow-400' },
  danger: { name: 'Danger', color: 'bg-red-600' },
  finished: { name: 'Finish', color: 'bg-white' },
}

/**
 * The flag to show: the race's mode, but Danger without one or while offline, since the track could be unsafe without us
 * hearing. Finish stays, as it can't change back. Reactive in markup or `$derived`.
 */
export function flagMode(): Mode {
  const known = race.state?.mode
  if (!known) return 'danger'
  if (race.connection !== 'connected' && known !== 'finished') return 'danger'
  return known
}
