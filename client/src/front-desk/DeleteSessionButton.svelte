<script lang="ts">
  import { canSend } from '../lib/socket.svelte.js'
  import DeleteSessionDialog from './DeleteSessionDialog.svelte'

  interface Props {
    sessionId: string
    /** The session's name, for the confirmation dialog. */
    label: string
    /** Drivers in the session; with drivers, deleting needs a confirmation. */
    driverCount: number
    /** The session is next on track; the dialog mentions it. */
    nextUp: boolean
    /** Called when an empty session should be deleted (with undo). */
    ondelete: () => void
  }
  let { sessionId, label, driverCount, nextUp, ondelete }: Props = $props()

  let dialog = $state<ReturnType<typeof DeleteSessionDialog>>()

  function onclick() {
    if (driverCount > 0) dialog?.show()
    else ondelete()
  }
</script>

<button
  class="flex-none h-11 px-3 shadow-xs md:h-9 md:shadow-none rounded-xl border border-zinc-200 bg-white text-red-700 text-sm font-medium whitespace-nowrap cursor-pointer enabled:hover:bg-zinc-100 disabled:opacity-50 disabled:cursor-not-allowed"
  type="button"
  disabled={!canSend()}
  {onclick}
>
  Delete<span class="sr-only md:not-sr-only">{' '}session</span>
</button>
<DeleteSessionDialog
  bind:this={dialog}
  {sessionId}
  {label}
  {driverCount}
  {nextUp}
/>
