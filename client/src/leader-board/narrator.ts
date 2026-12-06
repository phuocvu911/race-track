import type { Driver, Mode, RaceState, Session } from '../lib/types.js'
import { standings } from './standings.js'

export interface Narration {
  text: string
  urgent: boolean
}

/** The session is live only while its id is still the active session id. */
export function activeRaceSession(state: RaceState | null): Session | null {
  if (!state?.activeSessionId) return null
  return state.activeSession?.id === state.activeSessionId
    ? state.activeSession
    : null
}

function spokenLapTime(ms: number): string {
  const tenths = Math.round(ms / 100)
  const minutes = Math.floor(tenths / 600)
  const seconds = ((tenths % 600) / 10).toFixed(1)
  return minutes === 0
    ? `${seconds} seconds`
    : `${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ${seconds} seconds`
}

function ordinal(position: number): string {
  const remainder = position % 100
  if (remainder >= 11 && remainder <= 13) return `${position}th`
  const suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[position % 10] ?? 'th'
  return `${position}${suffix}`
}

function flagAnnouncement(mode: Mode): string {
  const announcements: Record<Mode, string> = {
    safe: 'Green flag. Racing resumes.',
    hazard: 'Yellow flag. Hazard on track, cars are slowing down.',
    danger: 'Red flag. The race is stopped.',
    finished: 'Chequered flag. The race is complete.',
  }
  return announcements[mode]
}

function winnerAnnouncement(session: Session): string {
  const winner = standings(session.drivers).find(
    (driver) => driver.fastestLapMs !== null,
  )
  if (!winner || winner.fastestLapMs === null) return ''
  return ` The winner is ${winner.name}, in car ${winner.carNumber}, with a lap of ${spokenLapTime(winner.fastestLapMs)}.`
}

function rankingAnnouncement(
  session: Session,
  previousSession: Session,
): string {
  const previousRanks = new Map<string, number>(
    standings(previousSession.drivers).map((driver, index) => [
      driver.id,
      index + 1,
    ]),
  )
  const changes = standings(session.drivers)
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

function gapInSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(1)} seconds`
}

function gapAnnouncement(session: Session, previousSession: Session): string {
  const previousDrivers = new Map<string, Driver>(
    previousSession.drivers.map((driver) => [driver.id, driver]),
  )
  const previousRanks = new Map<string, number>(
    standings(previousSession.drivers).map((driver, index) => [
      driver.id,
      index + 1,
    ]),
  )
  const ranked = standings(session.drivers)
  const improvement = ranked
    .map((driver, index) => ({
      driver,
      rank: index + 1,
      previousDriver: previousDrivers.get(driver.id),
      previousRank: previousRanks.get(driver.id),
    }))
    .find(
      ({ driver, rank, previousDriver, previousRank }) =>
        driver.fastestLapMs !== null &&
        previousDriver !== undefined &&
        previousDriver.fastestLapMs !== null &&
        driver.fastestLapMs < previousDriver.fastestLapMs &&
        rank === previousRank,
    )

  if (!improvement || improvement.driver.fastestLapMs === null) return ''

  if (improvement.rank === 1) {
    const second = ranked[1]
    if (!second || second.fastestLapMs === null) return ''
    return `Car ${improvement.driver.carNumber}, ${improvement.driver.name}, extends the lead to ${gapInSeconds(second.fastestLapMs - improvement.driver.fastestLapMs)}.`
  }

  const driverAhead = ranked[improvement.rank - 2]
  if (!driverAhead || driverAhead.fastestLapMs === null) return ''
  return `Car ${improvement.driver.carNumber}, ${improvement.driver.name}, closes in on ${ordinal(improvement.rank - 1)} place, ${gapInSeconds(improvement.driver.fastestLapMs - driverAhead.fastestLapMs)} behind.`
}

function firstTimedLapAnnouncement(
  session: Session,
  previousSession: Session,
): string {
  if (previousSession.drivers.some((driver) => driver.fastestLapMs !== null))
    return ''

  const previousDrivers = new Map<string, Driver>(
    previousSession.drivers.map((driver) => [driver.id, driver]),
  )
  const driver = session.drivers.find(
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
  state: RaceState,
  previousState: RaceState,
): Narration | null {
  const session = activeRaceSession(state)
  const previousSession = activeRaceSession(previousState)

  if (!previousSession && session) {
    return {
      text: `Race start. ${session.label || 'The race'} is underway. Green flag.`,
      urgent: true,
    }
  }

  if (
    previousSession &&
    session &&
    previousState.mode !== 'finished' &&
    state.mode === 'finished'
  ) {
    return {
      text: `Race complete. The chequered flag is out.${winnerAnnouncement(session)}`,
      urgent: true,
    }
  }

  if (
    previousSession &&
    previousState.mode === 'finished' &&
    !session &&
    state.sessionEnded
  ) {
    return {
      text: 'Race session ended. All cars are back in the pit lane. The leaderboard will reset for the next session soon.',
      urgent: true,
    }
  }

  if (
    previousSession &&
    session &&
    previousSession.id === session.id &&
    previousState.mode !== state.mode
  ) {
    return { text: flagAnnouncement(state.mode), urgent: true }
  }

  if (!previousSession || !session || previousSession.id !== session.id) {
    return null
  }

  const text =
    firstTimedLapAnnouncement(session, previousSession) ||
    rankingAnnouncement(session, previousSession) ||
    gapAnnouncement(session, previousSession)
  return text ? { text, urgent: false } : null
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
