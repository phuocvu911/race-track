<script lang="ts">
  import { CircleAlert } from '@lucide/svelte'
  import { emit } from '../lib/socket.svelte.js'

  const id = $props.id()
  let dialog = $state<HTMLDialogElement>()
  let finishing = $state(false)
  let error = $state<string | null>(null)

  /**
   * Opens the dialog as a modal. Clicking the backdrop does nothing (finishing can't be undone, so it must be deliberate); Esc closes it like Keep racing.
   * Focus starts on Keep racing, the first button, so Enter right away is safe.
   */
  export function show() {
    dialog?.showModal()
  }

  async function finish() {
    if (finishing) return
    finishing = true
    error = null
    const res = await emit('safety:finish-race', {})
    finishing = false
    if (!res.ok) {
      error = res.error
      return
    }
    // Usually already gone: the broadcast moves the page to the Finished panel before the reply arrives.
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
    // Esc mid-finish would hide the dialog while the race still finishes.
    if (finishing) e.preventDefault()
  }}
  onclose={() => (error = null)}
>
  <div class="flex flex-col gap-1.5 px-5 pt-5 pb-4 md:px-6 md:pt-6 md:pb-5">
    <h2 class="text-lg font-semibold" id="{id}-title">Finish the race?</h2>
    <p class="text-sm/normal text-zinc-500" id="{id}-description">
      Every display switches to the chequered flag and drivers head to the pit
      lane. This cannot be undone.
    </p>
    {#if error}
      <p
        class="mt-1.5 flex items-start gap-1.5 text-sm text-red-700"
        role="alert"
      >
        <CircleAlert class="mt-px flex-none" />
        <span>{error}</span>
      </p>
    {/if}
  </div>
  <div
    class="flex justify-end gap-2 px-5 py-4 md:px-6 border-t border-zinc-200 bg-zinc-100/60"
  >
    <button
      class="flex-1 h-12 md:flex-none md:h-10 px-4 rounded-xl border border-zinc-200 bg-white shadow-xs text-sm font-medium cursor-pointer enabled:hover:bg-zinc-100 disabled:cursor-not-allowed"
      type="button"
      disabled={finishing}
      onclick={() => dialog?.close()}
    >
      Keep racing
    </button>
    <button
      class="flex-1 h-12 md:flex-none md:h-10 px-4 rounded-xl bg-zinc-950 text-white text-sm font-medium cursor-pointer enabled:hover:bg-zinc-800 disabled:opacity-60 disabled:cursor-wait"
      type="button"
      disabled={finishing}
      onclick={finish}
    >
      {finishing ? 'Finishing…' : 'Finish race'}
    </button>
  </div>
</dialog>
