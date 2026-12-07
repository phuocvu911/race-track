import type { Driver } from '../lib/types.js'

/** Fastest lap first; drivers without a full lap go last, by car number, so a fresh race lists cars 1 to 8. */
export function standings(drivers: Driver[]): Driver[] {
  return [...drivers].sort(
    (a, b) =>
      // Infinity - Infinity is NaN, which is falsy, so two drivers without a time fall through to car number.
      (a.fastestLapMs ?? Infinity) - (b.fastestLapMs ?? Infinity) ||
      a.carNumber - b.carNumber,
  )
}
