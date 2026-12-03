<script lang="ts">
  import { CircleAlert } from '@lucide/svelte'
  import { emit } from '../lib/socket.svelte.js'

  interface Props {
    sessionId: string
    /** The session's name, e.g. "Session 5". */
    label: string
    /** Drivers booked in the session; they lose their spot. */
    driverCount: number
    /** The session is next on track. */
    nextUp: boolean
  }
  let { sessionId, label, driverCount, nextUp }: Props = $props()

  const id = $props.id()
  let dialog = $state<HTMLDialogElement>()
  let deleting = $state(false)
  let error = $state(false)

  const description = $derived(
    [
      nextUp && 'This session is next on track.',
      driverCount === 1
        ? '1 driver is booked and will lose their spot.'
        : `${driverCount} drivers are booked and will lose their spot.`,
      'This cannot be undone.',
    ]
      .filter(Boolean)
      .join(' '),
  )

  /**
   * Opens the dialog as a modal. Clicking the backdrop does nothing (a destructive choice must be deliberate); Esc closes it like Cancel.
   * Focus starts on Cancel, the first button, so Enter right away is safe.
   */
  export function show() {
    dialog?.showModal()
  }

  async function deleteSession() {
    if (deleting) return
    deleting = true
    error = false
    const res = await emit('frontdesk:delete-session', { sessionId })
    deleting = false
    if (!res.ok) {
      error = true
      return
    }
    // Usually already gone: the server's broadcast removes the session (and this dialog) before the reply arrives.
    dialog?.close()
  }
</script>

<dialog
  class="m-auto w-[calc(100%-2rem)] max-w-110 overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-950 shadow-xl backdrop:bg-zinc-950/45"
  role="alertdialog"
  aria-labelledby="{id}-title"
  aria-describedby="{id}-description"
  bind:this={dialog}
  oncancel={(e) => {
    // Esc mid-delete would hide the dialog while the delete still happens.
    if (deleting) e.preventDefault()
  }}
  onclose={() => (error = false)}
>
  <div class="flex flex-col gap-1.5 px-5 pt-5 pb-4 md:px-6 md:pt-6 md:pb-5">
    <h2 class="text-lg font-semibold" id="{id}-title">Delete {label}?</h2>
    <p class="text-sm/normal text-zinc-500" id="{id}-description">
      {description}
    </p>
    {#if error}
      <p
        class="mt-1.5 flex items-start gap-1.5 text-sm text-red-700"
        role="alert"
      >
        <CircleAlert class="mt-px flex-none" />
        <span>Couldn’t delete {label}. Try again.</span>
      </p>
    {/if}
  </div>
  <div
    class="flex justify-end gap-2 px-5 py-4 md:px-6 border-t border-zinc-200 bg-zinc-100/60"
  >
    <button
      class="flex-1 h-11 md:flex-none md:h-10 px-4 rounded-xl border border-zinc-200 bg-white shadow-xs text-sm font-medium cursor-pointer enabled:hover:bg-zinc-100 disabled:cursor-not-allowed"
      type="button"
      disabled={deleting}
      onclick={() => dialog?.close()}
    >
      Cancel
    </button>
    <button
      class="flex-1 h-11 md:flex-none md:h-10 px-4 rounded-xl bg-red-700 text-white text-sm font-medium cursor-pointer enabled:hover:bg-red-800 disabled:opacity-60 disabled:cursor-wait"
      type="button"
      disabled={deleting}
      onclick={deleteSession}
    >
      {deleting ? 'Deleting…' : 'Delete session'}
    </button>
  </div>
</dialog>
