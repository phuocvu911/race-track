<script lang="ts">
  import { ArrowRight } from '@lucide/svelte'
  import { connectionLost, isStale } from '../lib/connection.js'
</script>

<!-- The one loud thing on the screen. White, not a flag colour, so it can't be read as a race flag. -->
<div
  class={[
    'flex-none flex items-center gap-5 h-24 px-9 rounded-3xl bg-zinc-50 text-zinc-950 transition-[filter,opacity] duration-300 motion-reduce:transition-none',
    isStale() && 'grayscale',
    // Fainter once the card says the connection is lost: it's the one loud thing on the screen.
    connectionLost() ? 'opacity-30' : isStale() && 'opacity-50',
  ]}
  role="status"
>
  <ArrowRight class="size-10 shrink-0" strokeWidth={2.2} />
  <span class="font-display text-[2.75rem] font-semibold tracking-[-0.01em]">
    Please proceed to the paddock
  </span>
</div>
