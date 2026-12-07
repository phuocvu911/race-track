<script lang="ts">
  import { WifiOff } from '@lucide/svelte'
  import { fade } from 'svelte/transition'
  import { popIn, popOut } from '../../transitions.js'

  interface Props {
    /** What can't be updated and when it will be, e.g. "Standings can't be updated right now. …". */
    message: string
  }

  let { message }: Props = $props()
</script>

<!-- Centred on the screen, not on the list it covers, so it's the same spot on every display. The page fades its own content behind it. -->
<div
  class="fixed inset-0 flex items-center justify-center"
  transition:fade={{ duration: 200 }}
>
  <div
    in:popIn
    out:popOut
    class="w-205 py-12 px-14 rounded-3xl border border-zinc-800 bg-zinc-950 flex flex-col items-center gap-4 text-center shadow-2xl shadow-black/50"
    role="status"
  >
    <WifiOff class="size-14 text-zinc-400" />
    <span class="font-display text-[3.25rem] font-semibold tracking-[-0.02em]">
      Connection lost
    </span>
    <span class="text-[1.75rem] text-zinc-400">{message}</span>
  </div>
</div>
