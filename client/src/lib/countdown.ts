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

/** Time until `expiresAt` in whole minutes, rounded up, e.g. "12m". Reads `clock.now`, like `countdown`. */
export function minutesLeft(expiresAt: number): string {
  const minutes = Math.max(0, Math.ceil((expiresAt - clock.now) / 60_000))
  return `${minutes}m`
}

/** A lap time as "m:ss.sss", e.g. "0:58.214". */
export function formatLap(ms: number): string {
  const total = Math.round(ms)
  const seconds = String(Math.floor(total / 1000) % 60).padStart(2, '0')
  const millis = String(total % 1000).padStart(3, '0')
  return `${Math.floor(total / 60_000)}:${seconds}.${millis}`
}
