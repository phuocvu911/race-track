import type { Driver, Mode, RaceState, Session } from '../lib/types.js'
import { standings } from './standings.js'

/** The session is live only while its id is still the active session id. */
function activeRaceSession(state: RaceState | null): Session | null {
  if (!state?.activeSessionId) return null
  return state.activeSession?.id === state.activeSessionId
    ? state.activeSession
    : null
}

function ordinal(position: number): string {
  const remainder = position % 100
  if (remainder >= 11 && remainder <= 13) return `${position}th`
  const suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[position % 10] ?? 'th'
  return `${position}${suffix}`
}

function flagName(mode: Mode): string {
  const flags: Record<Mode, string> = {
    safe: 'green flag',
    hazard: 'yellow flag',
    danger: 'red flag',
    finished: 'chequered flag',
  }
  return flags[mode]
}

function winnerAnnouncement(session: Session): string {
  const winner = standings(session.drivers)[0]
  return winner
    ? ` The winner is ${winner.name}, in car ${winner.carNumber}.`
    : ''
}

function rankingAnnouncement(
  nextSession: Session,
  previousSession: Session,
): string {
  const previousRanks = new Map<string, number>(
    standings(previousSession.drivers).map((driver, index) => [
      driver.id,
      index + 1,
    ]),
  )
  const changes = standings(nextSession.drivers)
    .map((driver, index) => ({
      driver,
      previousRank: previousRanks.get(driver.id),
      rank: index + 1,
    }))
    .filter(
      (change) =>
        change.previousRank !== undefined &&
        change.previousRank !== change.rank,
    )

  const change =
    changes.find(
      (item) =>
        item.previousRank !== undefined && item.rank < item.previousRank,
    ) ?? changes[0]
  if (!change || change.previousRank === undefined) return ''

  const direction = change.rank < change.previousRank ? 'up' : 'down'
  return `Car ${change.driver.carNumber}, ${change.driver.name}, moves ${direction} to ${ordinal(change.rank)} place.`
}

function firstTimedLapAnnouncement(
  nextSession: Session,
  previousSession: Session,
): string {
  if (previousSession.drivers.some((driver) => driver.fastestLapMs !== null))
    return ''

  const previousDrivers = new Map<string, Driver>(
    previousSession.drivers.map((driver) => [driver.id, driver]),
  )
  const driver = nextSession.drivers.find(
    (item) =>
      item.fastestLapMs !== null &&
      previousDrivers.get(item.id)?.fastestLapMs === null,
  )
  return driver
    ? `Car ${driver.carNumber}, ${driver.name}, records the first timed lap and takes first place.`
    : ''
}

/** Returns the single highest-priority narration for a pair of state snapshots. */
export function narrationForState(
  nextState: RaceState,
  previousState: RaceState,
): string {
  const nextSession = activeRaceSession(nextState)
  const previousSession = activeRaceSession(previousState)

  if (!previousSession && nextSession) {
    return `Race start. ${nextSession.label || 'The race'} is underway. ${flagName(nextState.mode)}.`
  }

  if (
    previousSession &&
    nextSession &&
    previousState.mode !== 'finished' &&
    nextState.mode === 'finished'
  ) {
    return `Race complete. chequered flag is out.${winnerAnnouncement(nextSession)}`
  }

  if (
    previousSession &&
    previousState.mode === 'finished' &&
    !nextSession &&
    nextState.sessionEnded
  ) {
    return 'Race session ended. The track is clear and the session is closed. Drivers please return to the pits. The leaderboard will reset for the next session soon.'
  }

  if (
    previousSession &&
    nextSession &&
    previousSession.id === nextSession.id &&
    previousState.mode !== nextState.mode
  ) {
    return `Flag change. ${flagName(nextState.mode)}.`
  }

  if (
    !previousSession ||
    !nextSession ||
    previousSession.id !== nextSession.id
  ) {
    return ''
  }

  return (
    rankingAnnouncement(nextSession, previousSession) ||
    firstTimedLapAnnouncement(nextSession, previousSession)
  )
}

/** Makes the values the narrator compares independent from the reactive socket state. */
export function narratorSnapshot(state: RaceState): RaceState {
  return {
    ...state,
    activeSession: state.activeSession && {
      ...state.activeSession,
      drivers: state.activeSession.drivers.map((driver) => ({ ...driver })),
    },
  }
}
