import type { Driver } from './types.js'

/** Most drivers (and cars) in one session. Mirrors the server's limit in `src/state.js`. */
export const MAX_DRIVERS = 8

/** The car numbers, 1 to `MAX_DRIVERS`. */
export const CARS = Array.from({ length: MAX_DRIVERS }, (_, i) => i + 1)

/** Longest driver name. Mirrors the server's limit in `src/state.js`. */
export const MAX_NAME_LENGTH = 60

/** The input a driver error belongs to, so the form can highlight it. */
export type DriverField = 'name' | 'car'

/** Which rule failed, so a form can word it its own way (the edit row uses shorter texts). */
export type DriverErrorCode =
  | 'emptyName'
  | 'longName'
  | 'duplicateName'
  | 'full'
  | 'badCar'
  | 'carTaken'

export interface DriverError {
  field: DriverField
  code: DriverErrorCode
  message: string
}

/**
 * Checks a driver before it's saved, with the same rules as the server's `upsertDriver` in `src/state.js`
 * and the Front Desk board's wording. Returns the first problem, or `null` when it's fine.
 * `driverId` is the driver being edited (left out when adding), so it doesn't clash with itself.
 */
export function validateDriver(
  drivers: Driver[],
  draft: { name: string; carNumber: number | null; driverId?: string },
): DriverError | null {
  const name = draft.name.trim()
  const others = drivers.filter((d) => d.id !== draft.driverId)

  if (!name) {
    return {
      field: 'name',
      code: 'emptyName',
      message: 'Type the driver’s name first.',
    }
  }
  if (name.length > MAX_NAME_LENGTH) {
    return {
      field: 'name',
      code: 'longName',
      message: `Names can be at most ${MAX_NAME_LENGTH} characters.`,
    }
  }
  if (others.some((d) => d.name.toLowerCase() === name.toLowerCase())) {
    return {
      field: 'name',
      code: 'duplicateName',
      message: `${name} is already in this session. Names must be unique.`,
    }
  }
  if (
    draft.carNumber === null ||
    (!draft.driverId && drivers.length >= MAX_DRIVERS)
  ) {
    return {
      field: 'car',
      code: 'full',
      message: `All ${MAX_DRIVERS} cars are taken in this session.`,
    }
  }
  if (!CARS.includes(draft.carNumber)) {
    return {
      field: 'car',
      code: 'badCar',
      message: `Car numbers go from 1 to ${MAX_DRIVERS}.`,
    }
  }
  if (others.some((d) => d.carNumber === draft.carNumber)) {
    return {
      field: 'car',
      code: 'carTaken',
      message: `Car ${draft.carNumber} was just taken. Pick another car.`,
    }
  }
  return null
}
