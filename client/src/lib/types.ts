/** Race flag. `finished` is final until the session is ended. */
export type Mode = 'safe' | 'hazard' | 'danger' | 'finished'

export type SessionStatus = 'upcoming' | 'active' | 'finished' | 'ended'

export interface Driver {
  id: string
  name: string
  carNumber: number
  laps: number
  /** `null` until the car has completed a full lap (two crossings). */
  fastestLapMs: number | null
  /** Timestamp (ms) of the last lap-line crossing; `null` before the first. */
  lastCrossingAt: number | null
}

export interface Session {
  id: string
  label: string
  status: SessionStatus
  drivers: Driver[]
  createdAt: number
  /** Set when the race starts. */
  startedAt?: number
  durationMs?: number
  /** Set when the race finishes. */
  finishedAt?: number
  /** Set when the session is ended. */
  endedAt?: number
  /** Every lap-line crossing of the race, oldest first. Set when the race starts. */
  crossings?: Crossing[]
}

export interface Crossing {
  carNumber: number
  /** Server timestamp (ms). */
  at: number
}

/** The snapshot every client receives in `race:state` (`publicState()` on the server). */
export interface RaceState {
  /** The server's clock (ms) when the snapshot was made. `serverNow - crossing.at` is how long before the snapshot a crossing happened. */
  serverNow: number
  mode: Mode
  raceDurationMs: number
  activeSessionId: string | null
  /** The running race, or the last one shown on the leader board. */
  activeSession: Session | null
  upcomingSession: Session | null
  sessionEnded: boolean
  /** Upcoming sessions only. */
  sessions: Session[]
  /** Time left when the snapshot was sent; doesn't count down by itself. */
  remainingMs: number
}

export interface ServerToClientEvents {
  'race:state': (state: RaceState) => void
}

/**
 * The server's reply to a command (`acknowledge` in `src/sockets.js`). `error` is a message that can be shown to the user.
 * `result` is what the store returned, e.g. the new session's id for `frontdesk:create-session`; `undefined` for most commands.
 */
export type Ack = { ok: true; result: unknown } | { ok: false; error: string }

/** An empty payload. Commands without data still need it: the server reads the callback as the second argument. */
type NoPayload = Record<string, never>

/** Commands the client sends, each answered with an `Ack`. Every one is limited to its station's role (`bind` in `src/sockets.js`). */
export interface ClientToServerEvents {
  // Front desk
  'frontdesk:create-session': (
    payload: NoPayload,
    ack: (res: Ack) => void,
  ) => void
  'frontdesk:delete-session': (
    payload: { sessionId: string },
    ack: (res: Ack) => void,
  ) => void
  /** Adds a driver, or edits one when `driverId` is given. Names are 1–60 characters and unique per session; cars are 1–8. */
  'frontdesk:save-driver': (
    payload: {
      sessionId: string
      driverId?: string
      name: string
      carNumber: number
    },
    ack: (res: Ack) => void,
  ) => void
  'frontdesk:delete-driver': (
    payload: { sessionId: string; driverId: string },
    ack: (res: Ack) => void,
  ) => void
  /** Swaps two drivers' cars in one step, so it works even when no car is free. */
  'frontdesk:swap-drivers': (
    payload: { sessionId: string; driverId: string; otherDriverId: string },
    ack: (res: Ack) => void,
  ) => void

  // Race control
  'safety:start-race': (payload: NoPayload, ack: (res: Ack) => void) => void
  'safety:set-mode': (
    payload: { mode: Exclude<Mode, 'finished'> },
    ack: (res: Ack) => void,
  ) => void
  'safety:finish-race': (payload: NoPayload, ack: (res: Ack) => void) => void
  'safety:end-race': (payload: NoPayload, ack: (res: Ack) => void) => void

  // Lap-line tracker
  'observer:record-lap': (
    payload: { carNumber: number },
    ack: (res: Ack) => void,
  ) => void
  /** Takes back the last crossing of the race, whichever car it was. */
  'observer:undo-lap': (payload: NoPayload, ack: (res: Ack) => void) => void
}
