<script lang="ts">
  import { CircleAlert, LoaderCircle, Plus } from '@lucide/svelte'
  import { canSend, emit } from '../lib/socket.svelte.js'

  let creating = $state(false)
  let error = $state<string | null>(null)

  async function createSession() {
    if (creating) return
    creating = true
    error = null
    await beforecreate()
    const res = await emit('frontdesk:create-session', {})
    if (!res.ok) error = res.error
    else if (typeof res.result === 'string') oncreated(res.result)
    creating = false
  }

  interface Props {
    /** Called with the new session's id once the server has created it. */
    oncreated: (id: string) => void
    /** Runs and is awaited before the session is created, e.g. to make a pending delete final so the new session gets the freed number. */
    beforecreate: () => Promise<void>
  }
  let { oncreated, beforecreate }: Props = $props()
</script>

<!-- Phone and tablet: a compact "New" at the start of the session strip. Desktop: full width on top of the list. -->
<button
  class="flex-none flex items-center justify-center gap-1.5 h-13 px-3.5 whitespace-nowrap md:h-15 lg:order-1 lg:w-full lg:h-13 rounded-xl border-[1.5px] border-dashed border-zinc-300 bg-transparent text-zinc-700 text-sm font-semibold cursor-pointer enabled:hover:border-zinc-400 enabled:hover:bg-zinc-50 aria-disabled:opacity-60 aria-disabled:cursor-wait disabled:opacity-50 disabled:cursor-not-allowed"
  type="button"
  onclick={createSession}
  disabled={!canSend()}
  aria-disabled={creating}
>
  {#if creating}
    <LoaderCircle class="size-4 animate-spin motion-reduce:animate-none" />
    Creating…
  {:else}
    <Plus class="size-4" />
    <span>New<span class="sr-only lg:not-sr-only">{' '}session</span></span>
  {/if}
</button>
{#if error}
  <!-- `basis-full` drops it to its own line under the strip; on desktop `order` puts it right under the button. -->
  <p
    class="basis-full order-last flex items-start gap-1.5 text-sm/normal text-red-700 lg:order-2"
    role="alert"
  >
    <CircleAlert class="flex-none mt-px size-4" />
    <span>
      Couldn’t create a session.
      <button
        class="font-semibold underline underline-offset-2 cursor-pointer"
        type="button"
        onclick={createSession}
      >
        Try again
      </button>
    </span>
  </p>
{/if}
