import { io, type Socket } from 'socket.io-client'
import { clock } from './clock.svelte.js'
import { clearKey, loadKey, saveKey } from './session.js'
import type { StaffRole } from './stations.js'
import type {
  Ack,
  ClientToServerEvents,
  RaceState,
  ServerToClientEvents,
} from './types.js'

/** Who this page connects as, sent in the handshake's `auth`. `public` needs no key; the others need their own access key. */
export type Role = 'public' | StaffRole

/** The status of this page's socket connection. */
export type Connection =
  | 'idle' // connect hasn't been called yet
  | 'connecting' // first attempt, including failed retries during the grace period
  | 'connected' // live updates arriving
  | 'reconnecting' // was connected, then dropped; Socket.IO is retrying
  | 'unreachable' // never connected after the grace period; still retrying
  | 'offline' // the browser reports no network
  | 'denied' // access key rejected; no retry

export const race = $state<{
  state: RaceState | null
  updatedAt: number | null
  connection: Connection
  reconnectedAt: number | null
  /** When the connection last dropped; `null` while connected. */
  disconnectedAt: number | null
  /** What the page's socket is connected as; a staff role only once the server has accepted its key. */
  role: Role
  /** The station whose saved key is being tried on page load, so it isn't shown as locked meanwhile. */
  unlocking: StaffRole | null
}>({
  state: null,
  updatedAt: null,
  connection: 'idle',
  reconnectedAt: null,
  disconnectedAt: null,
  role: 'public',
  unlocking: null,
})

/** How long a first connection may keep failing before it counts as unreachable. */
const CONNECT_GRACE_MS = 4000

/** How long a command may wait for the server's reply. */
const COMMAND_TIMEOUT_MS = 5000

/** A socket typed for both directions: what the server sends and the commands the client sends. */
type RaceSocket = Socket<ServerToClientEvents, ClientToServerEvents>

/** Receives each race-state snapshot and whether it is the first one after connecting. */
export type RaceStateListener = (
  state: RaceState,
  isInitialState: boolean,
) => void

let socket: RaceSocket | null = null
let graceTimer: ReturnType<typeof setTimeout> | undefined
let hasConnected = false
let initialRaceStatePending = true
const raceStateListeners = new Set<RaceStateListener>()

/** True when the server couldn't be reached, false when it answered with a rejection. */
function isNetworkError(err: Error): boolean {
  return 'type' in err && err.type === 'TransportError'
}

/** Opens a new socket as `role`. It starts connecting right away, but nothing on the page reacts to it until it's adopted. */
function create(role: Role, accessKey?: string): RaceSocket {
  return io({
    auth: { role, accessKey },
    transports: ['websocket'],
  })
}

/** Makes `next` the page's socket, shutting down the current one first. */
function adopt(next: RaceSocket, role: Role) {
  // Listeners go first, so closing the old socket doesn't report a disconnect.
  socket?.removeAllListeners()
  socket?.close()
  socket = next
  race.role = role
  initialRaceStatePending = true

  socket.on('connect', () => {
    clearTimeout(graceTimer)
    if (
      race.connection === 'reconnecting' ||
      race.connection === 'offline' ||
      race.connection === 'unreachable'
    )
      race.reconnectedAt = Date.now()

    race.connection = 'connected'
    race.disconnectedAt = null
    hasConnected = true
    initialRaceStatePending = true
  })

  socket.on('disconnect', () => {
    race.disconnectedAt = Date.now()
    race.connection = navigator.onLine ? 'reconnecting' : 'offline'
  })

  socket.on('connect_error', (err) => {
    if (!navigator.onLine) {
      race.connection = 'offline'
      return
    }

    if (!isNetworkError(err)) {
      const role = race.role
      if (role !== 'public') {
        lock(role)
        return
      }

      race.connection = 'denied'
      return
    }

    if (hasConnected) race.connection = 'reconnecting'
    else if (race.connection !== 'connecting') race.connection = 'unreachable'
  })

  socket.on('race:state', (state) => {
    const isInitialState = initialRaceStatePending
    initialRaceStatePending = false
    race.state = state
    const now = Date.now()
    race.updatedAt = now
    clock.now = now
    raceStateListeners.forEach((listener) => listener(state, isInitialState))
  })
}

/** Subscribes to state snapshots without adding another Socket.IO connection. */
export function subscribeToRaceState(listener: RaceStateListener): () => void {
  raceStateListeners.add(listener)
  return () => raceStateListeners.delete(listener)
}

export function connect(role: Role) {
  if (socket?.active) return

  race.connection = 'connecting'
  graceTimer = setTimeout(() => {
    if (race.connection === 'connecting') race.connection = 'unreachable'
  }, CONNECT_GRACE_MS)

  adopt(create('public'), 'public')
  if (role !== 'public') {
    const saved = loadKey(role)
    if (saved !== null) {
      race.unlocking = role
      unlock(role, saved).then(() => {
        race.unlocking = null
      })
    }
  }
}

/** Tries an access key. Resolves `true` once the server accepts it and `false` if it rejects it; while the server can't be reached, it keeps retrying. */
export function unlock(role: StaffRole, key: string): Promise<boolean> {
  const attempt = create(role, key)
  return new Promise((resolve) => {
    attempt.once('connect', () => {
      adopt(attempt, role)
      saveKey(role, key)
      race.connection = 'connected'
      race.disconnectedAt = null
      hasConnected = true
      resolve(true)
    })
    attempt.once('connect_error', (err) => {
      if (!isNetworkError(err)) {
        clearKey(role)
        resolve(false)
      }
    })
  })
}

/** Forgets this station's key and switches the page back to a public connection. */
export function lock(role: StaffRole): void {
  clearKey(role)
  adopt(create('public'), 'public')
}

/** Whether commands can be sent right now; staff pages pause their buttons otherwise. Reactive when read in markup or `$derived`. */
export function canSend(): boolean {
  return race.connection === 'connected'
}

/** Sends a command and resolves with the server's reply. Never throws: no connection or no reply in time also come back as `{ ok: false, error }`. */
export async function emit<E extends keyof ClientToServerEvents>(
  event: E,
  payload: Parameters<ClientToServerEvents[E]>[0],
): Promise<Ack> {
  if (!socket?.connected) {
    return { ok: false, error: 'Not connected to the server.' }
  }

  try {
    // Socket.IO's types can't be resolved for a generic event name; emit's own signature already checks event and payload.
    const timed = socket.timeout(COMMAND_TIMEOUT_MS) as unknown as {
      emitWithAck(event: string, payload: unknown): Promise<Ack>
    }
    return await timed.emitWithAck(event, payload)
  } catch {
    return { ok: false, error: "The server didn't answer. Try again." }
  }
}
