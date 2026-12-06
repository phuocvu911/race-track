# Beachside Racetrack

A real-time race operations MVP built with Node.js, Express, Socket.IO, and Svelte. Race data is stored locally in `data/race-state.json`.

## Companion Narrator

The Leaderboard has an optional **Companion Narrator** for guests. It provides live spoken race commentary while guests watch the track, rather than requiring them to keep looking at the display. It also makes the current race easier to follow for guests who cannot see or read the leaderboard.

The narrator announces race starts, flags, completed sessions, selected leaderboard changes, lap-time gaps, and one minute remaining. It uses the browser's built-in Web Speech API: there is no AI service, API key, new backend endpoint, or server configuration involved.

Narration is off by default. On the Leaderboard, select **Turn on** in the Companion Narrator control; the choice is stored in that browser. Turn it off to immediately stop any active commentary. Browsers without Web Speech support show the control as unavailable.

## Requirements

- Node.js 22.9 or newer
- npm
- The three staff access keys below

## Start the server

Install dependencies once:

```sh
npm install
```

Create a `.env` file with a separate access key for each staff interface:

```sh
RECEPTIONIST_KEY='Hive'
OBSERVER_KEY='Helsinki'
SAFETY_KEY='Hiver9'
```

Then start the server:

```sh
npm start
```

The server listens on port `3000`.

## Project layout

```text
race-track/
  server.js             Express and Socket.IO entry point
  src/                  routes, socket handlers, and race state
  client/               Svelte public displays and staff interfaces
  data/race-state.json  locally persisted race data
```

## Socket commands

| Role             | Command event              | Purpose                               |
| ---------------- | -------------------------- | ------------------------------------- |
| Front desk       | `frontdesk:create-session` | Queue a race session                  |
| Front desk       | `frontdesk:save-driver`    | Add or edit a driver and assigned car |
| Front desk       | `frontdesk:delete-driver`  | Remove a driver                       |
| Front desk       | `frontdesk:swap-drivers`   | Swap two drivers' cars                |
| Front desk       | `frontdesk:delete-session` | Remove an upcoming session            |
| Race control     | `safety:start-race`        | Start the next grid and race clock    |
| Race control     | `safety:set-mode`          | Set Safe, Hazard, or Danger           |
| Race control     | `safety:finish-race`       | Finish early                          |
| Race control     | `safety:end-race`          | End after Finish when cars return     |
| Lap-line tracker | `observer:record-lap`      | Record a car crossing                 |
| Lap-line tracker | `observer:undo-lap`        | Take back the last crossing           |
