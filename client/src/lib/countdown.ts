import { clock } from './clock.svelte.js'
import { race } from './socket.svelte.js'

/** What the race clock shows when there's no race to time. */
export const NO_TIME = '--:--'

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

/** The race clock: what it shows, whether it's running, and how much of the race is left (0–1). */
export type RaceClock = { time: string; counting: boolean; left: number }

/**
 * The race clock as the Race Countdown shows it: time left while racing, "00:00" once finished, the full race time when a
 * session is queued, otherwise `NO_TIME`. Reactive in markup or `$derived`.
 */
export function raceClock(): RaceClock {
  const idle = { time: NO_TIME, counting: false, left: 0 }
  const s = race.state
  if (!s || race.updatedAt === null) return idle
  const session = s.activeSession
  if (session?.status === 'active') {
    const endsAt = race.updatedAt + s.remainingMs
    const time = countdown(endsAt) ?? NO_TIME
    const left = Math.min(1, Math.max(0, endsAt - clock.now) / s.raceDurationMs)
    return { time, counting: time !== '00:00', left }
  }
  if (session?.status === 'finished')
    return { time: '00:00', counting: false, left: 0 }
  if (s.upcomingSession)
    return { time: formatTime(s.raceDurationMs), counting: false, left: 1 }
  return idle
}
