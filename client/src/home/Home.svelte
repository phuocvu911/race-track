<script lang="ts">
  import { Lock, Maximize } from '@lucide/svelte'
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
<main
  class="max-w-300 m-auto pt-7 px-4 pb-12 flex flex-col gap-7 md:pt-11 md:px-8 md:pb-16 md:gap-11 lg:pt-14 lg:pb-20 lg:gap-14"
>
  <section class="flex flex-col gap-2 md:gap-3">
    <h1
      class="m-0 font-display font-semibold text-[1.875rem] leading-[1.15] tracking-tight text-balance md:text-[2.375rem] lg:text-5xl"
    >
      Where are you working today?
    </h1>
    <p
      class="m-0 max-w-2xl text-[0.9375rem] text-zinc-600 text-pretty md:text-lg"
    >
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

      <!-- Phones skip the side notes: the cards' own Locked line and the list say enough. -->
      <span class="hidden md:flex items-center gap-1.5 text-sm text-zinc-600">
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
