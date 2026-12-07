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
  class="flex-none h-11 px-3 md:h-9 rounded-xl bg-red-600/10 text-red-700 text-sm font-medium whitespace-nowrap cursor-pointer outline-none transition-colors duration-120 enabled:hover:bg-red-600/20 focus-visible:ring-3 focus-visible:ring-red-700/20 disabled:opacity-50 disabled:cursor-not-allowed"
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
