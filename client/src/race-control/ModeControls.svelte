<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity'
  import { canSend, emit, race } from '../lib/socket.svelte.js'
  import type { Mode } from '../lib/types.js'
  import FinishDialog from './FinishDialog.svelte'
  import ModeButton from './ModeButton.svelte'

  const MODES: Mode[] = ['safe', 'hazard', 'danger', 'finished']

  /** Checker squares across the Finish card's short side: fewer on the small phone cards. */
  const tablet = new MediaQuery('min-width: 48rem')
  const across = $derived(tablet.current ? 7 : 6)

  let dialog = $state<ReturnType<typeof FinishDialog>>()
  let error = $state<string | null>(null)

  /** Safe, Hazard and Danger change right away; Finish asks first, since it can't be undone. */
  async function pick(mode: Mode) {
    if (!canSend() || mode === race.state?.mode) return
    if (mode === 'finished') {
      dialog?.show()
      return
    }
    error = null
    const res = await emit('safety:set-mode', { mode })
    if (!res.ok) error = res.error
  }
</script>

<div
  role="group"
  aria-label="Race mode"
  class="flex-1 min-h-0 grid grid-cols-2 grid-rows-2 gap-3 md:gap-4"
>
  {#each MODES as mode (mode)}
    <ModeButton
      {mode}
      {across}
      pressed={race.state?.mode === mode}
      disabled={!canSend()}
      onclick={() => pick(mode)}
    />
  {/each}
</div>
{#if error}
  <p role="alert" class="text-sm text-red-700">{error}</p>
{/if}

<FinishDialog bind:this={dialog} />
