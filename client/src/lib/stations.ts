import { SlidersHorizontal, Timer, UserPlus } from '@lucide/svelte'
import type { Component } from 'svelte'

/** The staff stations by their URL path, in display order. */
export const STAFF_ROLES = [
  'front-desk',
  'race-control',
  'lap-line-tracker',
] as const

/** The roles that need an access key. */
export type StaffRole = (typeof STAFF_ROLES)[number]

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
