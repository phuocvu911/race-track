<script lang="ts">
  import { ArrowLeft, LoaderCircle } from '@lucide/svelte'
  import { clock } from '../../clock.svelte.js'
  import { countdown, formatAgo } from '../../countdown.js'
  import CheckeredFlag from '../../icons/CheckeredFlag.svelte'
  import { MODE } from '../../modes.js'
  import { race } from '../../socket.svelte.js'
  import type { StaffRole } from '../../stations.js'
  import { STATION_NAMES } from '../../stations.js'
  import type { RaceState } from '../../types.js'
  import LockButton from './LockButton.svelte'
  import LockMenu from './LockMenu.svelte'
  import StatusBar from './StatusBar.svelte'

  type Indicator =
    | { kind: 'dot'; color: string } // live race color or muted grey
    | { kind: 'ring' } // no race running
    | { kind: 'flag' } // finish
    | { kind: 'spinner' } // connecting

  type Line = {
    indicator: Indicator
    text: string
    /** What phones show in place of `text`; screen readers still read `text`. */
    textShort?: string
    time?: string
    muted?: boolean
  }

  const MUTED: Indicator = { kind: 'dot', color: 'bg-zinc-300' }

  function describe(s: RaceState, receivedAt: number | null): Line {
    const session = s.activeSession
    if (
      session &&
      (session.status === 'active' || session.status === 'finished')
    ) {
      if (s.mode === 'finished')
        return {
          indicator: { kind: 'flag' },
          text: `${session.label} · Finish`,
          textShort: session.label,
        }
      const m = MODE[s.mode]
      const endsAt =
        receivedAt !== null ? receivedAt + s.remainingMs : undefined
      return {
        indicator: { kind: 'dot', color: m.color },
        text: `${session.label} · ${m.word}`,
        textShort: session.label,
        time: countdown(endsAt),
      }
    }
    const next = s.upcomingSession
      ? `Next: ${s.upcomingSession.label}`
      : 'No sessions yet'
    return {
      indicator: { kind: 'ring' },
      text: `No race running · ${next}`,
      textShort: next,
    }
  }

  const line: Line = $derived.by(() => {
    const c = race.connection
    if (c === 'idle' || c === 'connecting')
      return {
        indicator: { kind: 'spinner' },
        text: 'Connecting…',
        muted: true,
      }
    if (!race.state)
      return {
        indicator: MUTED,
        text: 'No race info yet',
        muted: true,
      }

    const known = describe(race.state, race.updatedAt)
    if (c === 'connected') return known

    return {
      indicator: MUTED,
      text: `${known.text} · ${ago(race.updatedAt)}`,
      textShort: `${known.textShort ?? known.text} · ${ago(race.updatedAt)}`,
      muted: true,
    }
  })

  function ago(ts: number | null) {
    if (!ts) return 'a while ago'
    return formatAgo(clock.now - ts)
  }

  interface Props {
    role?: StaffRole
  }

  let { role }: Props = $props()
</script>

<header
  class="sticky top-0 z-10 flex items-center gap-2 h-header py-2 pr-2 pl-4 bg-white border-b border-zinc-200 md:gap-3 md:py-3 md:px-6"
>
  <span class="flex flex-col gap-0.5 min-w-0 flex-1">
    <span
      class="text-[0.9375rem] font-bold leading-tight whitespace-nowrap md:text-base"
    >
      {#if role}
        <span class="flex items-center gap-1.5 min-w-0">
          <a
            class="flex items-center gap-1 font-medium text-zinc-600 shrink-0 transition-colors hover:text-zinc-950 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            href="/"
          >
            <ArrowLeft class="size-4" />Home
          </a>
          <span class="text-zinc-300" aria-hidden="true">/</span>
          <span class="text-zinc-950 truncate">{STATION_NAMES[role]}</span>
        </span>
      {:else}
        <span class="tracking-tight">
          Beachside
          <span class="font-normal text-zinc-500">Racetrack</span>
        </span>
      {/if}
    </span>
    <span
      class="flex items-center gap-1.5 text-xs whitespace-nowrap md:text-sm {line.muted
        ? 'text-zinc-400'
        : 'text-zinc-600'}"
    >
      <span
        class="flex size-3 shrink-0 items-center justify-center"
        aria-hidden="true"
      >
        {#if line.indicator.kind === 'spinner'}
          <LoaderCircle
            class="size-3 animate-spin motion-reduce:animate-none"
          />
        {:else if line.indicator.kind === 'flag'}
          <CheckeredFlag class="size-3" />
        {:else if line.indicator.kind === 'ring'}
          <span
            class="size-1.75 rounded-full border-[1.5px] border-zinc-500"
          ></span>
        {:else}
          <span class="size-1.75 rounded-full {line.indicator.color}"></span>
        {/if}
      </span>
      <span class="truncate">
        <span class="max-md:sr-only">{line.text}</span>
        <span class="md:hidden" aria-hidden="true"
          >{line.textShort ?? line.text}</span
        >
      </span>
      {#if line.time}
        <span class="shrink-0">
          · <span class="font-mono tabular-nums">{line.time}</span>
        </span>
      {/if}
    </span>
  </span>
  {#if role}
    {#if race.role === role}
      <LockButton {role} />
    {/if}
  {:else}
    <LockMenu />
  {/if}
  <StatusBar />
</header>
