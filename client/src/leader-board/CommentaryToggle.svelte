<script lang="ts">
  import { Volume2, VolumeX } from '@lucide/svelte'
  import Tooltip from '../lib/components/Tooltip.svelte'
  import {
    type CommentaryStatus,
    commentary,
    toggle,
  } from './commentary.svelte.js'

  interface Look {
    tip: string
    icon: typeof Volume2
    /** Left out when blocked: that tip is about clicking anywhere, though M works too. */
    shortcut?: string
  }

  const LOOKS: Record<CommentaryStatus, Look> = {
    off: { tip: 'Turn on spoken race updates', icon: VolumeX, shortcut: 'M' },
    on: { tip: 'Turn off spoken race updates', icon: Volume2, shortcut: 'M' },
    blocked: {
      tip: 'Paused by the browser · click anywhere to resume',
      icon: VolumeX,
    },
  }

  const look = $derived(LOOKS[commentary.status])
</script>

<Tooltip text={look.tip} side="bottom" tone="light" shortcut={look.shortcut}>
  <button
    type="button"
    class="peer inline-flex items-center gap-2 h-10 px-2.5 rounded-lg text-sm font-medium whitespace-nowrap text-zinc-400 cursor-pointer transition-colors duration-120 hover:bg-white/7.5 hover:text-zinc-50 active:bg-white/12 aria-pressed:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-600"
    aria-pressed={commentary.status !== 'off'}
    aria-keyshortcuts="M"
    onclick={toggle}
  >
    <look.icon class="size-4.5" />
    Commentary
  </button>
</Tooltip>
