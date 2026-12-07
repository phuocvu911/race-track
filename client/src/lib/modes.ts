import type { Mode } from './types.js'

/** Word and dot color for each flag while a race runs. `finished` has none: it shows the chequered flag instead. */
export const MODE: Record<
  Exclude<Mode, 'finished'>,
  { word: string; color: string }
> = {
  safe: { word: 'Safe', color: 'bg-green-600' },
  hazard: { word: 'Hazard', color: 'bg-yellow-500' },
  danger: { word: 'Danger', color: 'bg-red-600' },
}
