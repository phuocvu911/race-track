import {
  boot,
  esc,
  formatCountdown,
  formatTime,
  getApp,
  getState,
  layout,
  registerScreen,
  subscribeToRaceState,
} from '/shared/app.js'

const app = getApp()
const narratorStorageKey = 'race-track:ai-narrator'
const narratorSupported =
  'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
let narratorEnabled = narratorSupported && getStoredNarratorPreference()

function getStoredNarratorPreference() {
  try {
    return window.localStorage.getItem(narratorStorageKey) === 'on'
  } catch {
    return false
  }
}

function saveNarratorPreference() {
  try {
    window.localStorage.setItem(
      narratorStorageKey,
      narratorEnabled ? 'on' : 'off',
    )
  } catch {
    // Narration should still work if storage is unavailable.
  }
}

function sortedDrivers(drivers = []) {
  return [...drivers].sort((a, b) => {
    if (a.fastestLapMs === null)
      return b.fastestLapMs === null ? a.carNumber - b.carNumber : 1
    if (b.fastestLapMs === null) return -1
    return a.fastestLapMs - b.fastestLapMs
  })
}

function ordinal(position) {
  const remainder = position % 100
  if (remainder >= 11 && remainder <= 13) return `${position}th`
  const suffix = { 1: 'st', 2: 'nd', 3: 'rd' }[position % 10] ?? 'th'
  return `${position}${suffix}`
}

function flagName(mode) {
  const flags = {
    safe: 'green flag',
    hazard: 'yellow flag',
    danger: 'red flag',
    finished: 'chequered flag',
  }
  return flags[mode] ?? 'race flag'
}

function activeRaceSession(state) {
  if (!state?.activeSessionId) return null
  return state.activeSession?.id === state.activeSessionId
    ? state.activeSession
    : null
}

function leaderboardAnnouncement(nextState, previousState) {
  const nextSession = activeRaceSession(nextState)
  const previousSession = activeRaceSession(previousState)
  if (!nextSession || !previousSession || nextSession.id !== previousSession.id)
    return ''

  const previousRanks = new Map(
    sortedDrivers(previousSession.drivers).map((driver, index) => [
      driver.id,
      index + 1,
    ]),
  )
  const changes = sortedDrivers(nextSession.drivers)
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

  if (!changes.length) return ''

  const change =
    changes.find((item) => item.rank < item.previousRank) ?? changes[0]
  const direction = change.rank < change.previousRank ? 'up' : 'down'
  return `Car ${change.driver.carNumber}, ${change.driver.name}, moves ${direction} to ${ordinal(change.rank)} place.`
}

function firstTimedLapAnnouncement(nextState, previousState) {
  const nextSession = activeRaceSession(nextState)
  const previousSession = activeRaceSession(previousState)
  if (!nextSession || !previousSession || nextSession.id !== previousSession.id)
    return ''
  if (previousSession.drivers.some((driver) => driver.fastestLapMs !== null))
    return ''

  // A driver's first crossing only starts their timer, so it has no best lap.
  const previousDrivers = new Map(
    previousSession.drivers.map((driver) => [driver.id, driver]),
  )
  const firstTimedDriver = nextSession.drivers.find(
    (driver) =>
      driver.fastestLapMs !== null &&
      previousDrivers.get(driver.id)?.fastestLapMs === null,
  )
  if (!firstTimedDriver) return ''

  return `Car ${firstTimedDriver.carNumber}, ${firstTimedDriver.name}, records the first timed lap and takes first place.`
}

function winnerAnnouncement(session) {
  const winner = sortedDrivers(session?.drivers)[0]
  if (!winner) return ''
  return ` The winner is ${winner.name}, in car ${winner.carNumber}.`
}

//sort the drivers by fastest lap time, then by car number if no lap time is available
function leaderboardRows(session) {
  if (!session?.drivers?.length) {
    return '<tr><td colspan="5" class="empty-copy">No race results yet. The leaderboard will update when a race begins.</td></tr>'
  }
  return sortedDrivers(session.drivers)
    .map(
      (driver, index) => `<tr>
        <td class="rank">${String(index + 1).padStart(2, '0')}</td>
        <td><span class="car-chip">${esc(driver.carNumber)}</span></td>
        <td><strong>${esc(driver.name)}</strong></td>
        <td class="best-time">${formatTime(driver.fastestLapMs)}</td>
        <td>${esc(driver.laps)}</td>
      </tr>`,
    )
    .join('')
}

function renderLeaderBoard() {
  const raceState = getState()
  const session = raceState?.activeSession
  const isActive = Boolean(raceState?.activeSessionId)

  app.innerHTML = layout(`<div class="page-heading">
    <div><h1>Leader <span class="accent">board</span></h1></div>
    <span class="badge mode-${esc(raceState?.mode ?? 'danger')}">${esc(raceState?.mode ?? 'danger')}</span>
  </div>
  <div class="grid grid-two">
    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">Race clock</p><h2>${isActive ? 'Time remaining' : 'Race status'}</h2></div></div>
      <div class="timer" data-countdown>${formatCountdown(raceState?.remainingMs ?? 0)}</div>
      <div class="timer-label">${isActive ? 'Until chequered flag' : session ? 'Session complete' : 'Standing by'}</div>
      <div class="stat-row" style="margin-top: 24px"><div class="stat"><span class="label">Race mode</span><strong class="mode-${esc(raceState?.mode ?? 'danger')}">${esc(raceState?.mode ?? 'danger')}</strong></div>
        <div class="stat"><span class="label">Drivers</span><strong>${session?.drivers.length ?? 0}</strong></div></div>
      <div class="narrator-control">
        <div><p class="eyebrow">Live commentary</p><h2>Companion Narrator</h2><p class="narrator-status" aria-live="polite">${narratorSupported ? (narratorEnabled ? 'On — announcing race and leaderboard changes.' : 'Off — turn on to hear race updates.') : 'Voice narration is unavailable in this browser.'}</p></div>
        <button class="button narrator-button" type="button" data-action="toggle-narrator" aria-pressed="${narratorEnabled}" ${narratorSupported ? '' : 'disabled'}>${narratorEnabled ? 'Turn off' : 'Turn on'}</button>
      </div>
    </section>
    <section class="panel">
      <div class="panel-heading"><div><p class="eyebrow">Fastest lap wins</p><h2>${session ? esc(session.label) : 'Standings'}</h2></div></div>
      <div style="overflow-x:auto"><table class="leader-table"><thead><tr><th>Pos</th><th>Car</th><th>Driver</th><th>Best lap</th><th>Laps</th></tr></thead><tbody>${leaderboardRows(session)}</tbody></table></div>
    </section>
  </div>`)
}

function narrate(message) {
  if (!narratorEnabled || !narratorSupported || !message) return
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(message)
  utterance.rate = 1.05
  window.speechSynthesis.speak(utterance)
}

function narrationForState(nextState, previousState) {
  if (!previousState) return ''

  const started = !previousState.activeSessionId && nextState.activeSessionId
  if (started) {
    return `Race start. ${nextState.activeSession?.label ?? 'The race'} is underway. ${flagName(nextState.mode)}.`
  }

  const finished =
    previousState.mode !== 'finished' && nextState.mode === 'finished'
  if (finished) {
    return `Race complete. ${flagName('finished')} is out.${winnerAnnouncement(nextState.activeSession)}`
  }

  const sessionEnded =
    previousState.mode === 'finished' &&
    previousState.activeSessionId &&
    !nextState.activeSessionId &&
    nextState.sessionEnded
  if (sessionEnded) {
    return 'Race session ended. The track is clear and the session is closed. Drivers please return to the pits. The leaderboard will reset for the next session soon.'
  }

  if (
    previousState.activeSessionId &&
    nextState.activeSessionId &&
    previousState.mode !== nextState.mode
  ) {
    return `Flag change. ${flagName(nextState.mode)}.`
  }

  return (
    leaderboardAnnouncement(nextState, previousState) ||
    firstTimedLapAnnouncement(nextState, previousState)
  )
}

subscribeToRaceState((nextState, previousState) => {
  narrate(narrationForState(nextState, previousState))
})

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action="toggle-narrator"]')
  if (!button || !narratorSupported) return

  narratorEnabled = !narratorEnabled
  saveNarratorPreference()
  if (narratorEnabled) {
    window.speechSynthesis.resume()
    narrate('Companion Narrator enabled. Live race updates will be announced.')
  } else {
    window.speechSynthesis.cancel()
  }
  renderLeaderBoard()
})

registerScreen(renderLeaderBoard)
boot()
