import { Flag, Hourglass, List, Users } from '@lucide/svelte'
import type { Component } from 'svelte'

/** The public display pages by their URL path, in display order. */
export const DISPLAYS = [
  'leader-board',
  'next-race',
  'race-countdown',
  'race-flags',
] as const

export type Display = (typeof DISPLAYS)[number]

/** Display names for the public display pages. */
export const DISPLAY_NAMES: Record<Display, string> = {
  'leader-board': 'Leaderboard',
  'next-race': 'Next Race',
  'race-countdown': 'Race Countdown',
  'race-flags': 'Race Flag',
}

/** Icons for the public display pages. */
export const DISPLAY_ICONS: Record<Display, Component> = {
  'leader-board': List,
  'next-race': Users,
  'race-countdown': Hourglass,
  'race-flags': Flag,
}
