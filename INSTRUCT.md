# Companion Narrator: frontend port brief

## Goal

Port the **Companion Narrator** feature to the new leaderboard frontend. Adapt
it to that frontend's component, state, and styling conventions; do not copy
the old leaderboard DOM or renderer wholesale.

The narrator is a local, event-driven voice feature. It consumes the existing
Socket.IO `race:state` event and uses the browser Web Speech API. It does not
call an LLM, TTS provider, or new backend endpoint.

## User interface

Place a **Companion Narrator** control on the leaderboard screen.

- The font end use Svelte, match that.
- It has an on/off button with `aria-pressed` that reflects the current value.
- The default is off. Persist the preference in browser storage so it survives
  a reload. A key such as `race-track:companion-narrator` is appropriate; read
  the old `race-track:ai-narrator` key once if preserving existing user
  preferences matters.
- On enable, speak: `Companion Narrator enabled. Live race updates will be announced.`
- On disable, immediately cancel any active utterance.
- If `speechSynthesis` or `SpeechSynthesisUtterance` is unavailable, disable
  the control and explain that voice narration is unavailable in this browser.
- Show an accessible live status such as “On — announcing race and leaderboard
  changes.” Do not rely on audio alone to communicate the setting.

Use the browser's `SpeechSynthesisUtterance` for this version. Before speaking
a new announcement, cancel the prior utterance so stale commentary is not
played after a later race-state update.

## Socket and state handling

Subscribe to `race:state` on the leaderboard's existing public Socket.IO
connection. Keep the immediately preceding state snapshot alongside the new
one, then derive **one or zero** announcements from each transition.

Do not announce the initial state received after connecting or reconnecting.
Do not modify the server protocol; the required state already contains:

- `activeSessionId`, `activeSession`, `mode`, and `sessionEnded`
- `activeSession.drivers[]` with `id`, `name`, `carNumber`, `laps`,
  `fastestLapMs`, and `lastCrossingAt`

Treat `activeSession` as an active race only when its `id` matches
`activeSessionId`. After a session is closed, `activeSession` can still be the
displayed result, so it must not be treated as a live race.

## Leaderboard order

Match the current leaderboard ordering exactly:

1. A non-null `fastestLapMs` ranks ahead of a null one.
2. Lower `fastestLapMs` ranks ahead of a higher one.
3. If both fastest laps are null, lower car number ranks first.

Use this same ordering to identify the winner and position changes. Do not
sort by total lap count.

## Announcement rules

Evaluate transitions in this priority order. Once a rule produces an
announcement, do not announce a lower-priority rule for that same state event.

| Transition                                                      | Required announcement behavior                                                                                                        |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| No active race → active race                                    | Announce the race start, session label, and initial flag.                                                                             |
| Any active `mode` changes                                       | Announce the flag: `safe` = green, `hazard` = yellow, `danger` = red.                                                                 |
| Any mode → `finished`                                           | Announce race completion and the chequered flag. Append the winner's name and car number from the final sorted leaderboard.           |
| Finished active race → no active race, with `sessionEnded` true | Announce that the race session ended and the track/session is closed. This corresponds to race control pressing **End race session**. |
| Driver ranking changes during the same active session           | Announce one driver who moved, preferring a driver who moved up: `Car {number}, {name}, moves up to {ordinal} place.`                 |
| First timed lap of the session, if it causes no rank movement   | Announce the driver as recording the first timed lap and taking first place.                                                          |

Suggested current wording:

```text
Race start. Race session 01 is underway. green flag.
Flag change. yellow flag.
Car 4, Alex, moves up to 1st place.
Car 4, Alex, records the first timed lap and takes first place.
Race complete. chequered flag is out. The winner is Alex, in car 4.
Race session ended. The track is clear and the session is closed. Drivers please return to the pits. The leaderboard will reset for the next session soon.
```

### Critical timing rule

**Never announce a driver's first line crossing as a completed/timed lap.**
The backend increments `laps` on that crossing, but `fastestLapMs` remains
`null` because it is only setting `lastCrossingAt` to start timing. A real
timed lap exists only when a later crossing changes `fastestLapMs` from `null`
to a number.

For the first-timed-lap fallback, require all of the following:

- the prior state has no driver with a non-null `fastestLapMs`;
- the current state has one driver whose `fastestLapMs` changed from `null` to
  a number; and
- no higher-priority announcement or position-change announcement was made.

## Implementation guardrails

- The feature is display-only; do not emit a new Socket.IO command or change
  race-control authorization.
- Keep narrator-specific state isolated from normal leaderboard rendering.
- The toggle must never prevent leaderboard rendering, socket updates, or the
  race clock from updating.
- Escape any user-supplied driver names when rendering HTML. Browser speech can
  receive the plain name string.
- If the new frontend supports cleanup/unmounting, unsubscribe from the socket
  and cancel speech when the leaderboard is unmounted.

## Acceptance checklist

- [ ] The control is labelled **Companion Narrator**, persists its on/off state,
      and is accessible.
- [ ] The initial `race:state` is silent.
- [ ] The first line crossing is silent because no `fastestLapMs` exists yet.
- [ ] The first actual timed lap is announced, even if that driver was already
      first due to the car-number tie-breaker.
- [ ] A later position change is announced once, preferring the driver moving
      up.
- [ ] Green, yellow, red, chequered, race start, and race completion are
      announced correctly.
- [ ] Race completion names the final winner and car using fastest-lap order.
- [ ] Pressing **End race session** produces the session-end announcement.
- [ ] Turning narration off cancels active speech; unavailable browser speech
      leaves a disabled, explained control.
- [ ] Run the new frontend's lint, type-check, and relevant component tests.

## Reference implementation

This branch's working reference is:

- `public/leader-board/script.js` — transition detection, announcement logic,
  and current Web Speech integration
- `public/leader-board/style.css` — control styling
- `public/shared/app.js` — the `race:state` subscription pattern
- `src/state.js` — authoritative lap timing semantics
