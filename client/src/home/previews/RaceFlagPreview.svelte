<script lang="ts">
  import Checkers from '../../lib/components/Checkers.svelte'
  import { FLAGS, flagMode } from '../../lib/flags.js'
  import type { Mode } from '../../lib/types.js'

  /** The name's colours on each flag: dark on yellow, and on a dark tag over the chequers. */
  const LABEL: Record<Mode, string> = {
    safe: 'text-white',
    hazard: 'text-zinc-950',
    danger: 'text-white',
    finished: 'px-1.5 py-1 rounded bg-zinc-950 text-white',
  }

  const mode = $derived(flagMode())
</script>

<!-- The live flag, with its name in the corner like the design. -->
<span
  class="relative size-full @container flex items-end p-3 {FLAGS[mode].color}"
>
  {#if mode === 'finished'}
    <Checkers across={4} />
  {/if}
  <span
    class="relative font-display font-bold uppercase tracking-[0.06em] leading-none text-[6.5cqw] {LABEL[
      mode
    ]}"
    >{FLAGS[mode].name}</span
  >
</span>
