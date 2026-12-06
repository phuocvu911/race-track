<script lang="ts">
  import { Lock, Maximize, Monitor } from '@lucide/svelte'
  import type { Component, ComponentProps } from 'svelte'

  import Header from '../lib/components/header/Header.svelte'
  import {
    DISPLAY_ICONS,
    DISPLAY_NAMES,
    DISPLAYS,
    type Display,
  } from '../lib/displays.js'
  import { locks } from '../lib/locks.svelte.js'
  import type { StaffRole } from '../lib/stations.js'
  import { STAFF_ROLES, STATION_ICONS, STATION_NAMES } from '../lib/stations.js'
  import PublicDisplayCard from './PublicDisplayCard.svelte'
  import PublicDisplayRow from './PublicDisplayRow.svelte'
  import LeaderBoardPreview from './previews/LeaderBoardPreview.svelte'
  import NextRacePreview from './previews/NextRacePreview.svelte'
  import RaceCountdownPreview from './previews/RaceCountdownPreview.svelte'
  import RaceFlagPreview from './previews/RaceFlagPreview.svelte'
  import StaffScreenCard from './StaffScreenCard.svelte'

  type StaffScreen = ComponentProps<typeof StaffScreenCard>

  const stationText: Record<
    StaffRole,
    Pick<StaffScreen, 'desc' | 'persona'>
  > = {
    'front-desk': {
      desc: 'Set up sessions and register drivers.',
      persona: 'Receptionist',
    },
    'race-control': {
      desc: 'Start races and set the flag.',
      persona: 'Safety Official',
    },
    'lap-line-tracker': {
      desc: 'Tap each car as it passes the line.',
      persona: 'Lap-line Observer',
    },
  }

  const displayDescs: Record<Display, string> = {
    'leader-board': 'Fastest laps, live.',
    'next-race': 'Who drives which car next.',
    'race-countdown': 'Time left in the race.',
    'race-flags': 'The current race flag.',
  }

  const displayPreviews: Record<Display, Component> = {
    'leader-board': LeaderBoardPreview,
    'next-race': NextRacePreview,
    'race-countdown': RaceCountdownPreview,
    'race-flags': RaceFlagPreview,
  }
</script>

<Header />
<main class="max-w-300 m-auto pt-14 px-8 pb-20 flex flex-col gap-14">
  <section class="flex flex-col gap-3">
    <h1
      class="m-0 font-display font-semibold text-5xl tracking-tight text-balance"
    >
      Where are you working today?
    </h1>
    <p class="m-0 max-w-2xl text-lg text-zinc-600 text-pretty">
      Choose what this device shows.
    </p>
  </section>
  <section class="flex flex-col gap-5" aria-labelledby="staff-h">
    <div class="flex items-baseline justify-between gap-4 flex-wrap">
      <h2
        class="m-0 text-base font-semibold uppercase tracking-widest text-zinc-600"
      >
        Staff screens
      </h2>

      <span class="flex items-center gap-1.5 text-sm text-zinc-600">
        <Lock class="size-4" />
        Access key required
      </span>
    </div>
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {#each STAFF_ROLES as role}
        {@const unlocked = locks.unlocked.find((s) => s.role === role)}
        <StaffScreenCard
          title={STATION_NAMES[role]}
          href="/{role}"
          icon={STATION_ICONS[role]}
          {...stationText[role]}
          expiresAt={unlocked?.expiresAt ?? null}
        />
      {/each}
    </div>
  </section>
  <section class="flex flex-col gap-5">
    <div class="flex align-baseline justify-between gap-4 flex-wrap">
      <h2
        class="m-0 text-base font-semibold uppercase tracking-widest text-zinc-600"
      >
        Public displays
      </h2>
      <span class="hidden md:flex items-center gap-1.5 text-sm text-zinc-600">
        <Maximize class="size-4" />
        Open on a smart display, then press Full screen
      </span>
      <span class="md:hidden flex items-center gap-1.5 text-sm text-zinc-600">
        <Monitor class="size-4" />
        For the big screens
      </span>
    </div>
    <div class="hidden md:grid grid-cols-1 md:grid-cols-4 gap-5">
      {#each DISPLAYS as display}
        <PublicDisplayCard
          title={DISPLAY_NAMES[display]}
          href="/{display}"
          desc={displayDescs[display]}
          preview={displayPreviews[display]}
        />
      {/each}
    </div>
    <div
      class="md:hidden bg-white border border-zinc-200 rounded-2xl overflow-hidden flex flex-col"
    >
      {#each DISPLAYS as display}
        <PublicDisplayRow
          title={DISPLAY_NAMES[display]}
          href="/{display}"
          icon={DISPLAY_ICONS[display]}
          desc={displayDescs[display]}
        />
      {/each}
    </div>
  </section>
</main>
