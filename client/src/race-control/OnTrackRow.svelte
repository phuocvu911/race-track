<script lang="ts">
  import { ChevronUp } from '@lucide/svelte'
  import type { Session } from '../lib/types.js'
  import DriversSheet from './DriversSheet.svelte'

  interface Props {
    /** The session on the track. */
    session: Session
  }
  let { session }: Props = $props()

  let sheet = $state<ReturnType<typeof DriversSheet>>()

  const count = $derived(
    session.drivers.length === 1
      ? '1 driver'
      : `${session.drivers.length} drivers`,
  )
</script>

<!-- Phone only: there's no side panel, so this row opens the drivers in a bottom sheet. -->
<button
  type="button"
  aria-haspopup="dialog"
  onclick={() => sheet?.show()}
  class="flex-none flex items-center gap-2.5 w-full h-14 px-4.5 bg-white border border-zinc-200 rounded-2xl shadow-xs text-zinc-950 cursor-pointer outline-none hover:bg-zinc-50 focus-visible:border-zinc-950 focus-visible:ring-3 focus-visible:ring-zinc-950/10 md:hidden"
>
  <span class="text-xs font-semibold uppercase tracking-widest">On track</span>
  <span class="text-sm text-zinc-600">{count}</span>
  <ChevronUp class="ml-auto size-4.5" />
</button>

<DriversSheet bind:this={sheet} {session} />
