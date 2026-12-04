<script lang="ts">
  import { tick } from 'svelte'
  import type { Session } from '../lib/types.js'
  import DriverList from './DriverList.svelte'

  interface Props {
    /** The session on the track. */
    session: Session
  }
  let { session }: Props = $props()

  let dialog = $state<HTMLDialogElement>()

  /** Opens the sheet as a modal. Esc, a tap or swipe down on the handle, or a tap on the backdrop closes it. */
  export function show() {
    dialog?.showModal()
  }

  /** How far the handle must be pulled down to close the sheet; less than that and it springs back. */
  const CLOSE_AT_PX = 80
  /** Movement below this still counts as a tap, not a drag. */
  const TAP_TOLERANCE_PX = 4

  let dragging = $state(false)
  /** How far the sheet is pulled down right now, in px. */
  let offset = $state(0)
  let startY = 0
  /** The pointer moved enough to be a drag, so the click that follows the release shouldn't close the sheet. */
  let moved = false

  function onpointerdown(e: PointerEvent) {
    dragging = true
    moved = false
    startY = e.clientY
    // Keeps the moves coming to the handle even when the finger slides off it.
    if (e.currentTarget instanceof HTMLElement)
      e.currentTarget.setPointerCapture(e.pointerId)
  }

  function onpointermove(e: PointerEvent) {
    if (!dragging) return
    // Only downwards: the sheet can't be pulled up past its open position.
    offset = Math.max(0, e.clientY - startY)
    if (offset > TAP_TOLERANCE_PX) moved = true
  }

  /** On release, closes if pulled far enough, sliding on from where the finger let go; otherwise springs back. */
  async function onpointerup() {
    if (!dragging) return
    dragging = false
    if (offset <= CLOSE_AT_PX) {
      offset = 0
      return
    }
    // Closing right away would happen while `transition-none` is still on the page, so the sheet would just vanish.
    // Wait for Svelte to put the transition back (`tick`), and for the browser to draw that frame, then close.
    await tick()
    requestAnimationFrame(() => {
      dialog?.close()
      offset = 0
    })
  }

  function onpointercancel() {
    dragging = false
    offset = 0
  }
</script>

<!--
  A bottom sheet: a modal <dialog> pinned to the bottom edge (`mt-auto`). The padding is on the inner div, so a click
  whose target is the dialog itself can only be on the backdrop.
-->
<dialog
  bind:this={dialog}
  aria-label="On track"
  class={[
    'mt-auto mb-0 mx-0 w-full max-w-none max-h-[85dvh] p-0 rounded-t-3xl bg-white text-zinc-950 shadow-[0_-10px_30px_rgba(0,0,0,0.15)]',
    // Slides up when it opens and back down when it closes. `starting:` is where opening starts from; `transition-discrete`
    // keeps the dialog shown until it has slid away. Browsers without these just show and hide it at once.
    'translate-y-full open:translate-y-0 starting:open:translate-y-full transition-[translate,overlay,display] transition-discrete duration-300 ease-out',
    // The backdrop fades in and out with it.
    'backdrop:bg-zinc-950/0 open:backdrop:bg-zinc-950/45 starting:open:backdrop:bg-zinc-950/0 backdrop:transition-[background-color,overlay,display] backdrop:transition-discrete backdrop:duration-300',
    'motion-reduce:transition-none motion-reduce:backdrop:transition-none',
    // While dragging, the sheet follows the finger directly instead of easing after it.
    dragging && 'transition-none',
  ]}
  style:translate={offset > 0 ? `0 ${offset}px` : undefined}
  onclick={(e) => {
    if (e.target === dialog) dialog.close()
  }}
  onclose={onpointercancel}
>
  <div class="px-5 pb-6">
    <!-- The handle: a full-width strip that can be dragged down, or tapped (or pressed with Enter) to close. `touch-none` stops the browser from scrolling the page instead. -->
    <button
      type="button"
      aria-label="Close"
      class="flex items-center justify-center w-full h-8 mb-0.5 touch-none cursor-grab active:cursor-grabbing"
      {onpointerdown}
      {onpointermove}
      {onpointerup}
      {onpointercancel}
      onclick={() => {
        if (!moved) dialog?.close()
      }}
    >
      <span class="block w-10 h-1 rounded-full bg-zinc-300"></span>
    </button>
    <DriverList {session} />
  </div>
</dialog>
