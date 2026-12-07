<script lang="ts">
  import type { Snippet } from 'svelte'

  /** How long an action can be undone. The timer pauses while the toast is hovered or focused. */
  const UNDO_MS = 5000

  interface Props {
    /** What can be undone, or `null` to hide the toast. A new value restarts the timer. */
    pending: unknown
    /** Called when Undo is pressed. Without it there's no Undo button (e.g. an error message). */
    onundo?: () => void
    /** Called when the time is up; the owner then makes the change final. */
    onexpire: () => void
    /** Called on `pointerdown` on Undo, before the click (e.g. to remember whether a popover was open). */
    onundopointerdown?: () => void
    /** Shows the message in red, for something that went wrong. */
    error?: boolean
    /** The icon and the message. */
    children: Snippet
  }
  let {
    pending,
    onundo,
    onexpire,
    onundopointerdown,
    error = false,
    children,
  }: Props = $props()

  let timer: ReturnType<typeof setTimeout> | undefined
  let remaining = UNDO_MS
  let startedAt = 0
  // Plain variables, not $state: the effect below must not restart when they change.
  let hovered = false
  let focused = false

  function start() {
    startedAt = Date.now()
    timer = setTimeout(() => onexpire(), remaining)
  }

  function pause() {
    if (timer === undefined) return
    clearTimeout(timer)
    timer = undefined
    remaining -= Date.now() - startedAt
  }

  function resume() {
    if (timer === undefined && !hovered && !focused) start()
  }

  // Runs again for each new `pending` value, so every action gets the full time.
  $effect(() => {
    if (pending == null) {
      // The toast is gone, so `pointerleave` and `focusout` may never fire.
      hovered = false
      focused = false
      return
    }
    remaining = UNDO_MS
    if (!hovered && !focused) start()
    return () => {
      clearTimeout(timer)
      timer = undefined
    }
  })
</script>

<div role="status">
  {#if pending != null}
    <div
      class={[
        'fixed inset-x-3 bottom-6 z-20 flex items-center gap-2.5 h-14 pl-4 rounded-2xl border border-zinc-200 bg-white shadow-lg text-sm md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:gap-3.5 md:h-13 md:rounded-xl',
        onundo ? 'pr-2' : 'pr-4',
        error && 'text-red-700',
      ]}
      role="presentation"
      onpointerenter={() => {
        hovered = true
        pause()
      }}
      onpointerleave={() => {
        hovered = false
        resume()
      }}
      onfocusin={() => {
        focused = true
        pause()
      }}
      onfocusout={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        focused = false
        resume()
      }}
    >
      <span
        class="flex flex-1 min-w-0 items-center gap-2.5 font-medium md:flex-none md:gap-3.5"
      >
        {@render children()}
      </span>
      {#if onundo}
        <button
          class="h-11 px-4 rounded-lg border border-zinc-200 bg-white text-zinc-950 font-medium text-sm cursor-pointer hover:bg-zinc-100 md:h-9 md:px-3 md:rounded-md md:text-sm"
          type="button"
          onpointerdown={onundopointerdown}
          onclick={onundo}
        >
          Undo
        </button>
      {/if}
    </div>
  {/if}
</div>
