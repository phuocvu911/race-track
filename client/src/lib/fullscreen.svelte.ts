/** Whether the page is in full screen through the Fullscreen API. F11 and kiosk mode don't count: the browser doesn't report them. */
export const fullscreen = $state({
  active: document.fullscreenElement !== null,
})

document.addEventListener('fullscreenchange', () => {
  fullscreen.active = document.fullscreenElement !== null
})

/** False where the page can't go full screen, like Safari on iPhone. */
export const canFullscreen = document.fullscreenEnabled

export function enterFullscreen() {
  document.documentElement.requestFullscreen().catch(() => {
    // Refused (e.g. not started by a key press or click): stay windowed.
  })
}
