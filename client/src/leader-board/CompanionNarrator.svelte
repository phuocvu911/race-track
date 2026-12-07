<script lang="ts">
  import { onMount } from 'svelte'
  import { subscribeToRaceState } from '../lib/socket.svelte.js'
  import type { RaceState } from '../lib/types.js'
  import { cancel, resume, speak, toggle } from './commentary.svelte.js'
  import {
    activeRaceSession,
    narrationForState,
    narratorSnapshot,
  } from './narrator.js'

  const ONE_MINUTE_MS = 60_000

  let previousState: RaceState | null = null
  let scheduledSessionId: string | null = null
  let oneMinuteTimer: ReturnType<typeof setTimeout> | undefined

  /** Schedules "One minute remaining" once per race; a finished or ended race cancels it. */
  function scheduleOneMinuteCall(state: RaceState): void {
    const session = activeRaceSession(state)
    if (session?.status !== 'active' || state.mode === 'finished') {
      clearTimeout(oneMinuteTimer)
      scheduledSessionId = null
      return
    }

    if (session.id === scheduledSessionId) return
    scheduledSessionId = session.id

    const delay = state.remainingMs - ONE_MINUTE_MS
    if (delay > 0)
      oneMinuteTimer = setTimeout(
        () => speak({ text: 'One minute remaining.', urgent: true }),
        delay,
      )
  }

  /** M toggles, here rather than on the button: the header with the button is gone in full screen. */
  function onkeydown(event: KeyboardEvent) {
    if (event.key.toLowerCase() === 'm') {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
      toggle()
      return
    }
    // Browsers don't let Escape allow sound, so it would show "on" while staying silent.
    if (event.key === 'Escape') return
    // A focused button resumes with its click; resuming here first would let the toggle's click turn it off.
    if (!(event.target instanceof HTMLButtonElement)) resume()
  }

  onMount(() => {
    const unsubscribe = subscribeToRaceState((snapshot, isInitialState) => {
      const state = narratorSnapshot(snapshot)
      scheduleOneMinuteCall(state)
      if (!isInitialState && previousState)
        speak(narrationForState(state, previousState))
      previousState = state
    })

    return () => {
      unsubscribe()
      clearTimeout(oneMinuteTimer)
      cancel()
    }
  })
</script>

<svelte:window onclick={resume} {onkeydown} />
