import type { Narration } from './narrator.js'

const STORAGE_KEY = 'race-track:companion-narrator'

/** Blocked: left on from an earlier visit, but the browser keeps the page silent until someone clicks or presses a key. */
export type CommentaryStatus = 'off' | 'on' | 'blocked'

/** False where the browser can't speak; the toggle is hidden then. */
export const canSpeak =
  'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window

export const commentary = $state({ status: initialStatus() })

function initialStatus(): CommentaryStatus {
  if (!canSpeak || !storedOn()) return 'off'
  // Older Safari has no userActivation: assume blocked, the first click resumes it.
  return navigator.userActivation?.hasBeenActive ? 'on' : 'blocked'
}

function storedOn(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

function save(on: boolean): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // Voice narration still works when browser storage is unavailable.
  }
}

/** Off → on, on → off. Blocked resumes silently, like a click anywhere else. */
export function toggle(): void {
  if (!canSpeak) return
  if (commentary.status === 'blocked') return resume()

  const on = commentary.status === 'off'
  commentary.status = on ? 'on' : 'off'
  save(on)
  if (on) {
    speak({
      text: 'Companion Narrator enabled. Live race updates will be announced.',
      urgent: true,
    })
  } else {
    cancel()
  }
}

/** Any click or key press lets the browser play sound, so a blocked commentary can go on. */
export function resume(): void {
  if (commentary.status === 'blocked') commentary.status = 'on'
}

export function speak(narration: Narration | null): void {
  if (commentary.status !== 'on' || !narration) return
  if (!narration.urgent && window.speechSynthesis.speaking) return
  cancel()
  window.speechSynthesis.resume()
  const utterance = new SpeechSynthesisUtterance(narration.text)
  utterance.rate = 1.05
  window.speechSynthesis.speak(utterance)
}

export function cancel(): void {
  if (canSpeak) window.speechSynthesis.cancel()
}
