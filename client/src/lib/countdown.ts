import { clock } from './clock.svelte.js'

/**
 * Time left until `endsAt` as "mm:ss", never below "00:00"; `undefined` without an end time.
 * `endsAt` is on the device's clock (`race.updatedAt + remainingMs`). Reads `clock.now`, so it ticks every second in markup or `$derived`.
 */
export function countdown(endsAt?: number): string | undefined {
  if (!endsAt) return undefined
  const s = Math.max(0, Math.ceil((endsAt - clock.now) / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}
