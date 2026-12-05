import { clock } from './clock.svelte.js'

/** A duration as "mm:ss", rounded up to the second, never below "00:00". */
export function formatTime(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/**
 * Time left until `endsAt` as "mm:ss", never below "00:00"; `undefined` without an end time.
 * `endsAt` is on the device's clock (`race.updatedAt + remainingMs`). Reads `clock.now`, so it ticks every second in markup or `$derived`.
 */
export function countdown(endsAt?: number): string | undefined {
  return endsAt ? formatTime(endsAt - clock.now) : undefined
}
