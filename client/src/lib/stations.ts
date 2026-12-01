import { SlidersHorizontal, Timer, UserPlus } from '@lucide/svelte'
import type { Component } from 'svelte'
import type { StaffRole } from './socket.svelte.js'

/** Display names for the staff stations. */
export const STATION_NAMES: Record<StaffRole, string> = {
  'front-desk': 'Front Desk',
  'race-control': 'Race Control',
  'lap-line-tracker': 'Lap-line Tracker',
}

/** Icons for the staff stations. */
export const STATION_ICONS: Record<StaffRole, Component> = {
  'front-desk': UserPlus,
  'race-control': SlidersHorizontal,
  'lap-line-tracker': Timer,
}

/** Every staff role, in display order. `Object.keys` types its result as `string[]`; this record's keys are exactly the staff roles. */
export const STAFF_ROLES = Object.keys(STATION_NAMES) as StaffRole[]
