/** The public display pages, by their URL path. */
export type Display =
  | 'leader-board'
  | 'next-race'
  | 'race-countdown'
  | 'race-flags'

/** Display names for the public display pages. */
export const DISPLAY_NAMES: Record<Display, string> = {
  'leader-board': 'Leaderboard',
  'next-race': 'Next Race',
  'race-countdown': 'Race Countdown',
  'race-flags': 'Race Flag',
}
