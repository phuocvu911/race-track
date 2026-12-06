<script lang="ts">
  import { onMount } from 'svelte'
  import { subscribeToRaceState } from '../lib/socket.svelte.js'
  import type { RaceState } from '../lib/types.js'
  import {
    type Narration,
    narrationForState,
    narratorSnapshot,
  } from './narrator.js'

  const STORAGE_KEY = 'race-track:companion-narrator'
  const ONE_MINUTE_MS = 60_000
  const supported =
    'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

  let enabled = $state(supported && storedPreference())
  let previousState: RaceState | null = null
  let oneMinuteSessionId: string | null = null
  let oneMinuteTimer: ReturnType<typeof setTimeout> | undefined

  const status = $derived(
    supported
      ? enabled
        ? 'On — announcing race and leaderboard changes.'
        : 'Off — turn on to hear race updates.'
      : 'Voice narration is unavailable in this browser.',
  )

  function storedPreference(): boolean {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'on'
    } catch {
      return false
    }
  }

  function savePreference(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off')
    } catch {
      // Voice narration still works when browser storage is unavailable.
    }
  }

  function cancel(): void {
    if (supported) window.speechSynthesis.cancel()
  }

  function speak(narration: Narration | null): void {
    if (!enabled || !supported || !narration) return
    if (!narration.urgent && window.speechSynthesis.speaking) return
    cancel()
    window.speechSynthesis.resume()
    const utterance = new SpeechSynthesisUtterance(narration.text)
    utterance.rate = 1.05
    window.speechSynthesis.speak(utterance)
  }

  function clearOneMinuteTimer(): void {
    clearTimeout(oneMinuteTimer)
    oneMinuteTimer = undefined
  }

  function scheduleOneMinuteAnnouncement(state: RaceState): void {
    const session = state.activeSession
    const active =
      session?.id === state.activeSessionId &&
      session.status === 'active' &&
      state.mode !== 'finished'
    if (!active || !session) {
      clearOneMinuteTimer()
      oneMinuteSessionId = null
      return
    }

    if (oneMinuteSessionId === session.id) return

    const delay = state.remainingMs - ONE_MINUTE_MS
    oneMinuteSessionId = session.id
    if (delay < 0) return

    clearOneMinuteTimer()
    oneMinuteTimer = setTimeout(() => {
      oneMinuteTimer = undefined
      const latestState = previousState
      const latestSession = latestState?.activeSession
      if (
        !latestState ||
        latestState.activeSessionId !== session.id ||
        latestSession?.status !== 'active' ||
        latestState.mode === 'finished'
      )
        return
      speak({ text: 'One minute remaining.', urgent: true })
    }, delay)
  }

  function toggle(): void {
    if (!supported) return

    enabled = !enabled
    savePreference()
    if (enabled) {
      speak({
        text: 'Companion Narrator enabled. Live race updates will be announced.',
        urgent: true,
      })
    } else {
      cancel()
    }
  }

  onMount(() => {
    const unsubscribe = subscribeToRaceState((snapshot, isInitialState) => {
      const state = narratorSnapshot(snapshot)
      scheduleOneMinuteAnnouncement(state)
      if (!isInitialState && previousState)
        speak(narrationForState(state, previousState))
      previousState = state
    })

    return () => {
      unsubscribe()
      clearOneMinuteTimer()
      cancel()
    }
  })
</script>

<section
  class="flex items-center gap-5 rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-4 text-left"
  aria-label="Companion Narrator"
>
  <div class="min-w-0">
    <p class="text-sm font-semibold uppercase tracking-widest text-zinc-400">
      Live commentary
    </p>
    <h2 class="mt-1 text-2xl font-semibold text-zinc-50">Companion Narrator</h2>
    <p class="mt-1.5 text-base leading-snug text-zinc-400" aria-live="polite">
      {status}
    </p>
  </div>
  <button
    class="shrink-0 rounded-xl border border-zinc-600 px-4 py-2.5 text-lg font-semibold text-zinc-50 transition-colors hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:border-zinc-700 disabled:text-zinc-500 aria-pressed:border-green-500 aria-pressed:bg-green-500/15 aria-pressed:text-green-300"
    type="button"
    aria-pressed={enabled}
    disabled={!supported}
    onclick={toggle}
  >
    {enabled ? 'Turn off' : 'Turn on'}
  </button>
</section>
