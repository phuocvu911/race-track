# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Beachside Racetrack: a real-time race-operations MVP. `npm install` then `npm start` (or `npm run dev`) must work on a fresh clone with no extra steps. Real-time communication goes through Socket.IO messages only: no polling, and no HTTP APIs for sending data.

## Commands

- `npm start`: builds the Svelte client (`vite build client` → `dist/`), then starts the server
- `npm run dev`: same, with `TIMER_MINUTES=1` and `node --watch` (restarts on server changes only; does not rebuild the client)
- `npm run dev:client`: Vite dev server with HMR (port 5173); proxies `/socket.io` to `localhost:3000`. Run it alongside `npm run dev`.
- `npm run build`: client build only
- `npm run lint` / `npm run check` (Biome, writes fixes) / `npx biome ci .` (what CI runs)
- `npx svelte-check --tsconfig ./client/tsconfig.json`: type-checks the client (`.ts` and `.svelte`). Not in CI yet.
- There is no test suite.

The server exits at startup unless `RECEPTIONIST_KEY`, `OBSERVER_KEY` and `SAFETY_KEY` are set (loaded from `.env` via `--env-file-if-exists`; see `.env.example`, which also sets `PORT=3000`).

## Architecture

- `server.js`: Express + Socket.IO on one HTTP server. Validates the access keys, serves the static frontend directory and page routes, and creates the state store, persisted to `data/race-state.json`.
- `src/state.js`: `createStateStore`, the single source of truth. All mutations happen here; they throw `Error`s with user-facing messages and save atomically (write to `.tmp`, then rename). `publicState()` builds the one snapshot that every client receives. Sessions move through `upcoming → active → finished → ended`; modes are `safe | hazard | danger | finished`.
- `src/sockets.js`: authenticates in `io.use` from `socket.handshake.auth = { role, accessKey }`. `role` is either `public` or a page name (`front-desk`, `race-control`, `lap-line-tracker`), mapped to a key. A wrong key is rejected after a 500ms delay. `bind(role, event, action)` wires each command event to a store call, replies to the acknowledgement callback with `{ ok, result | error }`, then broadcasts `race:state` to everyone. The race timer is a server-side `setTimeout` (`finishTimer`/`finishIfExpired`) that also resumes after a restart.
- `src/routes.js`: maps each first-level route (`/front-desk`, `/race-control`, `/leader-board`, …) to `<page>/index.html` inside the static directory.
- Event names are namespaced by role: `frontdesk:*`, `safety:*`, `observer:*`. The table is in README.md.

## Frontend

Svelte 5 + TypeScript + Tailwind 4, in `client/`. The server serves its Vite build (`dist/`).

### Client layout

Paths below are relative to `client/`.

- `client/` is the Vite root; one `package.json` at the repo root. Build output goes to `../dist`. Each page has its own HTML entry (`<page>/index.html`, listed in `build.rolldownOptions.input`) and `src/<page>/main.ts`; the home page's HTML is `index.html`.
- `src/lib/socket.svelte.ts`: the only socket. Exports the reactive `race` state (`state`, `updatedAt`, `connection`, `reconnectedAt`, `disconnectedAt`, `role`, and `unlocking` while a saved key is tried on load) and `connect(role)`. `Connection` is `idle | connecting | connected | reconnecting | unreachable | offline | denied`; a first connection stays `connecting` for a 4 s grace period before `unreachable`. Pages call `connect` in `main.ts`; components only read `race`. Commands go through `emit(event, payload)`, typed by `ClientToServerEvents`; it never throws and resolves with the server's `Ack` (`{ ok, result | error }`). `canSend()` is false while the connection is down; staff pages pause their buttons on it.
- `src/lib/types.ts`: the server's data and events (`RaceState`, `Session`, `Driver`, `Mode`, `ServerToClientEvents`, `ClientToServerEvents`, `Ack`), mirroring `publicState()` and `src/sockets.js`. Update it in the same commit as any server change to that data.
- `src/lib/clock.svelte.ts`: a shared `clock.now` ticking every second (countdowns, "40s ago"). `src/lib/countdown.ts`: `countdown(endsAt)` gives "mm:ss" ("h:mm:ss" from an hour up) from it (the header, Race Control's Time left, Race Countdown and the Leaderboard use it); also `formatTime(ms)`, `formatAgo(ms)` ("40s ago", "1h 5m ago"; every "… ago" uses it) and `formatLap(ms)` ("0:58.214").
- `src/lib/connection.ts`: `isConnecting()` (no state yet, inside the grace period), `isStale()` (has state, connection down for 2 s, from `race.disconnectedAt`; the Leaderboard and Next Race fade their content to grey then, and the Race Countdown pulses) and `connectionLost()` (down for 8 s: the "Connection lost" card). Reactive when read in markup or `$derived`.
- `src/lib/transitions.ts`: `popIn`/`popOut`, the shared scale-and-fade (only a fade with reduced motion), e.g. the "Connection lost" card and Next Race's driver cards.
- `src/lib/race.ts`: `MAX_DRIVERS`, `CARS`, `MAX_NAME_LENGTH` and `validateDriver`, which mirrors the server's `upsertDriver` rules so forms can check before sending and tell which input a server error belongs to. `src/lib/modes.ts`: the flag word and colour per mode (Hazard is `yellow-500` here, for small dots on light pages; Race Control's big mode cards and the dark public displays use `yellow-400`).
- `src/lib/components/`: shared components. `header/` holds `Header` (race status line), the only one of that folder used from outside (apart from `STATUS_BAR_ID`, which paused controls point at), and its parts: `StatusBar` (connection bar; unlocked staff stations get a "Changes are paused" message instead of the public one), `LockButton` (station pages) and `LockMenu` (Home). `StaffGate` shows `UnlockCard` until the station's key is accepted (nothing while a saved key is tried, so it doesn't flash). `UndoToast` is the bottom toast with Undo and its 5 s timer (paused on hover or focus); its owner keeps what's pending and what undo and commit do. `Tooltip` wraps a button that has the `peer` class. `Skeleton` is a pulsing placeholder that takes its size and radius as `class`. `header/DisplayHeader` is the public displays' slim "Home / name" bar with Full screen (hidden in full screen). `display/` holds what the Leaderboard and Next Race share: `DisplayTitle` (label + session name), `DisplayFootnote` (connecting/reconnecting/"last updated", plus each page's `message`), `EmptyCard` (`dimmed` greys it out) and `ConnectionLostCard` (centred on the screen and never faded; the page fades its own content). `src/lib/icons/`: own SVG icons with a `class` prop and `currentColor`. Components used by one page only live in that page's folder (e.g. `src/home/`).
- Countdowns use `updatedAt + remainingMs` (both on the device's clock), never the server's `startedAt`.
- The Leaderboard and Next Race are designed at 1920×1080 and scale as a whole: their `index.html` sets `<html class="text-[min(0.833vw,1.481vh)]">` (1rem = 16px at 1920×1080), so every size on those pages is in rem.

### Conventions

- TypeScript is strict (`extends @tsconfig/svelte`). Stay on TypeScript 6: svelte-check doesn't support 7 without extra flags.
- `<script lang="ts">` in every component; props as `interface Props` + `: Props = $props()`, read elsewhere with `ComponentProps<typeof X>`.
- Type-only imports use `import type` (`verbatimModuleSyntax`). Local imports end in `.js`, even for `.ts` files.
- Prefer lookups over `if` chains: `Record<Union, …>` so a new union member is a type error until handled.
- Fonts are self-hosted with Fontsource in `app.css`: Inter for text (the default), JetBrains Mono for numbers (`font-mono`), Space Grotesk for titles and big words (`font-display`).
- Links and buttons ease their colour changes through a base rule in `app.css`, so a button only needs its `hover:` classes; `transition-none` opts out (menu items).
- Tailwind classes are written out in full (never built from strings). Breakpoints: phone below `md`, tablet `md`, desktop `lg`.
- To replay a flash, rebuild the element with `{#key}` (with a CSS keyframe like `animate-flash`, or a Svelte transition) when it can be replaced; when it can't, like a focused button, use `element.animate()` (the Lap-line Tracker's car tiles).

## Tooling

Biome is the only linter and formatter: single quotes, no semicolons, 2 spaces, width 80. `html.experimentalFullSupportEnabled` is on so that `.svelte` markup is linted and formatted, and `css.parser.tailwindDirectives` so that `@utility`/`@apply` parse. Lefthook runs `biome check --write` on staged files before each commit. CI (`.github/workflows/ci.yml`) runs `npx biome ci .`.
