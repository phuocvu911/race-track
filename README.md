# Beachside Racetrack

A real-time race operations system for a local racetrack. Staff register drivers, start and control races, and record lap times from their own devices. Spectators and drivers follow along on public displays that update the instant something changes.

- **Backend:** Node.js (JavaScript), Express and Socket.IO
- **Frontend:** Svelte 5, TypeScript and Tailwind CSS, built with Vite

![Leaderboard during a race](docs/screenshots/leader-board.png)

## Contents

- [Highlights](#highlights)
- [Getting started](#getting-started)
- [Access from other networks](#access-from-other-networks)
- [Interfaces](#interfaces)
- [User guide](#user-guide)
- [Design decisions](#design-decisions)
- [Extra features](#extra-features)
- [AI addition: Companion Narrator](#ai-addition-companion-narrator)
- [Architecture](#architecture)
- [Development](#development)
- [AI usage](#ai-usage)
- [Authors](#authors)

## Highlights

Beyond what the brief asked for:

**Made for the people using it**

- **Undo everywhere it matters.** Every change at the Front Desk (adding, removing, moving or swapping drivers, deleting a session) can be taken back for 5 seconds, and the Lap-line Observer can undo a mistaken tap.
- **Drag and drop drivers** between cars at the Front Desk, or move and swap them from a car menu.
- **Tap-proof lap timing.** Big tiles that flash on every tap, an 800 ms guard against accidental double taps, and a clear message when a tap couldn't be recorded.
- **The race flag is always in view** on Race Control and the Lap-line Tracker, so staff always know the state of the track.
- **Staff stations lock themselves** after 30 minutes without use, and can all be locked at once from the home page, with Undo.

**Built for the real world**

- **Fails safe.** A Race Flag screen that loses its connection shows the red Danger flag, never a flag that may be out of date. Dead links are noticed within about 3 seconds.
- **Honest about the connection.** A status bar slides in when a screen reconnects. Staff buttons pause until it's back, and public displays fade to grey, so nobody acts on stale data.
- **Survives restarts.** The race state is saved after every change and the race timer runs on the server, so a restart mid-race picks up exactly where it left off.

**Polished on every screen**

- **Phone, tablet and desktop** layouts for every staff station; the Lap-line Tracker works in either orientation.
- **Public displays designed for a 1080p TV** that scale as a whole to any screen, with a Full screen button (or <kbd>F</kbd>).
- **Spoken commentary** on the Leaderboard: see the [AI addition](#ai-addition-companion-narrator).
- **Accessible:** keyboard support, screen-reader labels and reduced-motion support throughout.

## Getting started

### Requirements

- [Node.js](https://nodejs.org/) 22.9 or newer
- npm

### 1. Install

```sh
npm install
```

### 2. Set the access keys

The server will not start without an access key for each staff station:

| Variable           | Unlocks          |
| ------------------ | ---------------- |
| `RECEPTIONIST_KEY` | Front Desk       |
| `SAFETY_KEY`       | Race Control     |
| `OBSERVER_KEY`     | Lap-line Tracker |

The easiest way is a `.env` file in the project root, which is loaded automatically. Copy the example and fill in the keys:

```sh
cp .env.example .env
```

```sh
# .env
PORT=3000
RECEPTIONIST_KEY=8ded6076
SAFETY_KEY=a2d393bc
OBSERVER_KEY=662e0f6c
```

Environment variables work too, and take priority over `.env`:

```sh
export RECEPTIONIST_KEY=8ded6076
export SAFETY_KEY=a2d393bc
export OBSERVER_KEY=662e0f6c
```

If a key is missing, the server prints which ones and exits:

```text
Missing required access keys: SAFETY_KEY
Set all three environment variables before starting the server. See README.md.
```

### 3. Start

```sh
npm start
```

This builds the frontend and starts the server at <http://localhost:3000> (set `PORT` to change it). Races last 10 minutes.

For development, run:

```sh
npm run dev
```

Races then last **1 minute**, and the server restarts when its code changes. The script sets its variable in POSIX shell syntax, so on Windows run it from Git Bash or WSL.

## Access from other networks

Staff devices and public displays don't have to be on the same network as the server. [ngrok](https://ngrok.com/) gives the local server a public HTTPS address:

1. Install ngrok and sign in once: `ngrok config add-authtoken <your-token>`.
2. Start the server with `npm start`.
3. In a second terminal, run:

   ```sh
   ngrok http 3000
   ```

4. ngrok prints a forwarding address, such as `https://866ed777.ngrok-free.app`. Every interface is reachable under it, e.g. `https://866ed777.ngrok-free.app/leader-board`.

Socket.IO runs over WebSockets, which ngrok forwards without extra setup.

## Interfaces

Each interface has its own first-level route. The home page (`/`) links to all of them.

### Staff stations

| Interface        | Route               | Used by           | Access key         |
| ---------------- | ------------------- | ----------------- | ------------------ |
| Front Desk       | `/front-desk`       | Receptionist      | `RECEPTIONIST_KEY` |
| Race Control     | `/race-control`     | Safety Official   | `SAFETY_KEY`       |
| Lap-line Tracker | `/lap-line-tracker` | Lap-line Observer | `OBSERVER_KEY`     |

### Public displays

| Interface      | Route             | Shows                                                     |
| -------------- | ----------------- | --------------------------------------------------------- |
| Leaderboard    | `/leader-board`   | Fastest lap and current lap per car, time left, race flag |
| Next Race      | `/next-race`      | The next session's drivers and their cars                 |
| Race Countdown | `/race-countdown` | Time left in the race                                     |
| Race Flag      | `/race-flags`     | The current flag, full screen                             |

Every public display has a **Full screen** button in its top bar.

## User guide

The guide follows one race session from booking to the moment the cars are back in the pit lane.

### Home

The home page lists every interface. Staff can open their station from here, and see which stations are unlocked in this browser tab.

![Home page](docs/screenshots/home.png)

### Unlocking a staff station

Staff stations ask for their access key before connecting. A wrong key shows an error after a short delay, and the station asks again.

Once accepted, the key is remembered in that browser tab for 30 minutes of inactivity, so a reload doesn't lock the station. Use **Lock** in the header to lock it right away.

![Unlocking Race Control](docs/screenshots/unlock.png)

### 1. Book drivers at the Front Desk

The Receptionist manages the upcoming sessions at `/front-desk`:

- **New session** adds a session. Sessions are numbered in order (Session 1, Session 2, …) and run in that order.
- **Add a driver** adds a name to the selected session, up to 8 drivers. The first free car is preselected; pick another one if needed.
- **Edit name** (the pencil next to a driver) renames them. Their car menu moves them to a free car or swaps cars with another driver.
- Drivers and sessions can be changed or deleted until their race starts. Each change can be taken back with **Undo** for 5 seconds.

![Front Desk](docs/screenshots/front-desk.png)

### 2. Drivers check the Next Race display

The Next Race display shows the next session's drivers and their car numbers, updated as the Receptionist books them.

![Next Race](docs/screenshots/next-race.png)

### 3. Start the race from Race Control

The Safety Official opens `/race-control`. Before a race, it shows the next session's drivers and cars, so they can brief the drivers.

**Start race** starts the timer. At that moment:

- the race mode becomes **Safe**,
- the Leaderboard switches to this race,
- the Next Race display moves on to the following session,
- Race Control shows the race mode controls.

![Race Control during a race](docs/screenshots/race-control-racing.png)

### 4. Control the race mode

During the race, the Safety Official sets the mode with the four buttons on Race Control. The Race Flag displays around the track follow immediately:

| Mode   | Race Flag display     | Drivers should     |
| ------ | --------------------- | ------------------ |
| Safe   | Solid green           | Race               |
| Hazard | Solid yellow          | Drive slowly       |
| Danger | Solid red             | Stop driving       |
| Finish | Chequered black/white | Return to the pits |

| Safe                                                     | Hazard                                                       | Finish                                                       |
| -------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ |
| ![Race Flag: Safe](docs/screenshots/race-flags-safe.png) | ![Race Flag: Hazard](docs/screenshots/race-flags-hazard.png) | ![Race Flag: Finish](docs/screenshots/race-flags-finish.png) |

### 5. Record laps on the Lap-line Tracker

The Lap-line Observer opens `/lap-line-tracker` on a phone or tablet. Each car in the race has a large button with its number. Tap it each time that car crosses the lap line.

- The first crossing starts lap 1. Each crossing after that completes a lap and records its time.
- **Undo** takes back the most recent tap.
- The current race flag is shown in a band above the cars.

| Tablet                                                                        | Phone                                                                       |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| ![Lap-line Tracker on a tablet](docs/screenshots/lap-line-tracker-tablet.png) | ![Lap-line Tracker on a phone](docs/screenshots/lap-line-tracker-phone.png) |

### 6. Follow the race on the public displays

The **Leaderboard** lists the cars in this race by fastest lap, with each car's current lap, the time left and the race flag.

The **Race Countdown** shows the time left in large numbers.

![Race Countdown](docs/screenshots/race-countdown.png)

### 7. Finish the race

When the timer reaches zero, the race finishes by itself. The Safety Official can also finish it early with **Finish race**, after a confirmation.

The mode becomes **Finish** and the Race Flag displays show the chequered flag. Finish can't be changed to another mode. The Lap-line Observer keeps tapping cars as they come in.

![Race Control after the finish](docs/screenshots/race-control-finished.png)

### 8. End the session

When every car is back in the pit lane, the Safety Official presses **End session**. Then:

- the mode becomes **Danger**, so the track is closed while staff move around it,
- Race Control shows the next session's drivers and cars to brief, or that there are no upcoming races,
- the Next Race display shows the next session and asks its drivers to proceed to the paddock,
- the Lap-line Tracker shows that the session has ended and its buttons stop working,
- the Leaderboard keeps the final results until the next race starts.

![Next Race asking drivers to the paddock](docs/screenshots/next-race-paddock.png)

## Design decisions

Where the brief left behaviour open, we chose the following:

**Sessions and drivers**

- A session can't start without at least one driver.
- Sessions run in the order they were created. Their numbers are never reused, even after a session is deleted.
- Only upcoming sessions can be edited or deleted. Once a race starts, its drivers and cars are fixed.
- Driver names are trimmed, 1 to 60 characters long, and unique within a session regardless of letter case.
- Cars are numbered 1 to 8, one driver per car.
- When a race starts, sessions that have already ended are removed from the system.

**Lap timing**

- A car's first crossing starts lap 1 without a time. Lap times are measured between consecutive crossings.
- Two taps on the same car less than 0.8 s apart are treated as an accidental double tap, and the second is ignored.
- The observer can undo the last tap, in case the wrong car was tapped.
- Laps are recorded while the race is in Finish mode, as the cars complete their last lap. Once the session is ended, the buttons are disabled.

**Displays**

- The Leaderboard ranks cars by fastest lap. Cars without a completed lap are listed after them, by car number.
- Before the first race, the Leaderboard shows "No results yet" and names the next session.
- The last race's results stay on the Leaderboard until the next race starts.
- Before the first race and between sessions, the mode is **Danger**: the track is not safe until a race is started.
- If a public display loses its connection, it greys out its content and shows "Connection lost". The Race Flag shows Danger instead, unless the race is already finished.

**Timer**

- The race timer runs on the server, not in the browsers. If the server restarts during a race, the timer continues from where it was. If the race ran out while the server was down, it finishes as soon as the server is back.

## Extra features

### Persistent data

All race data is saved to `data/race-state.json` after every change, so the server can be restarted at any point, even mid-race, without losing anything. Writes are atomic (written to a temporary file, then renamed), so a crash can't leave a half-written file. Delete the file to start from an empty system.

### Receptionist chooses the cars

Instead of a random assignment, the Receptionist picks each driver's car. The first free car is preselected, so the default still needs no extra step.

## AI addition: Companion Narrator

**What it is.** Optional spoken race commentary on the Leaderboard. It announces race starts, flag changes, the finish, lead changes and close lap-time gaps, and when one minute is left.

**Who it is for.** Spectators at the track: those who want to watch the cars rather than the screen, and guests who can't see or read the Leaderboard well.

**Why it matters.** The Leaderboard only helps people who are looking at it. The narrator brings the same information to everyone within earshot, so spectators can keep their eyes on the track and still know who's leading.

**How to run it.** It's part of the normal build and is **off by default**, so the Leaderboard behaves exactly as specified unless someone turns it on:

1. Start the server with `npm start` and open `/leader-board`.
2. Select **Commentary** in the top bar, or press <kbd>M</kbd>.

The choice is saved in that browser. The narrator uses the browser's built-in [Web Speech API](https://developer.mozilla.org/docs/Web/API/Web_Speech_API): no external service, API key or server change is involved. In browsers without speech support, the button is hidden.

## Architecture

```text
race-track/
├── server.js          Node.js (JavaScript) server: Express + Socket.IO; checks the access keys
├── src/
│   ├── state.js       The race state: every change, its rules and saving to disk
│   ├── sockets.js     Socket authentication, commands and broadcasts
│   └── routes.js      One route per interface
├── client/            Svelte 5 + TypeScript frontend (Vite)
│   ├── <interface>/   One HTML entry per interface
│   └── src/
│       ├── <interface>/  Each interface's components
│       └── lib/          Shared socket, types, components and helpers
└── data/              Saved race state (created on first start)
```

### Real-time flow

1. Every page opens one Socket.IO connection. Public displays connect as `public`; staff stations send their role and access key, which the server checks before accepting the connection.
2. On connecting, the client receives the full race state (`race:state`).
3. Staff actions are sent as commands. The server validates each one in `src/state.js`, saves the new state, replies to the sender with `{ ok, result }` or `{ ok, error }`, and broadcasts the new `race:state` to every connected client.

There is one source of truth, on the server; clients only render the latest state they received.

### Socket events

Each command is accepted only from its station's role.

| Station          | Event                      | Purpose                                   |
| ---------------- | -------------------------- | ----------------------------------------- |
| Front Desk       | `frontdesk:create-session` | Add an upcoming session                   |
| Front Desk       | `frontdesk:delete-session` | Delete an upcoming session                |
| Front Desk       | `frontdesk:save-driver`    | Add a driver, or change their name or car |
| Front Desk       | `frontdesk:delete-driver`  | Remove a driver                           |
| Front Desk       | `frontdesk:swap-drivers`   | Swap two drivers' cars                    |
| Race Control     | `safety:start-race`        | Start the next session and its timer      |
| Race Control     | `safety:set-mode`          | Set Safe, Hazard or Danger                |
| Race Control     | `safety:finish-race`       | Finish the race early                     |
| Race Control     | `safety:end-race`          | End the session once the cars are back    |
| Lap-line Tracker | `observer:record-lap`      | Record a car crossing the lap line        |
| Lap-line Tracker | `observer:undo-lap`        | Take back the last crossing               |
| Server → all     | `race:state`               | The full race state, after every change   |

## Development

| Command                                              | What it does                                                                            |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `npm run dev:client`                                 | Vite dev server with hot reload at <http://localhost:5173>; run alongside `npm run dev` |
| `npm run build`                                      | Build the frontend only                                                                 |
| `npm run check`                                      | Lint and format with Biome, fixing what it can                                          |
| `npx svelte-check --tsconfig ./client/tsconfig.json` | Type-check the frontend                                                                 |

A pre-commit hook (Lefthook) formats staged files, and CI runs `npx biome ci .` on pull requests and pushes to `main`.

## AI usage

We used AI throughout the project, and logged each use: what we asked, what we kept, and what we changed or rejected.

- [AI log: Hoang](AI_LOG_hoang.md)
- [AI log: Jere](AI_LOG_jere.md)

## Authors

- **Hoang Phuoc Vu** ([@phuocvu911](https://github.com/phuocvu911))
- **Jere Meskanen** ([@meskane](https://github.com/meskane))
