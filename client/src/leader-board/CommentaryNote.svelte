<script lang="ts">
  import { Volume2, VolumeX } from '@lucide/svelte'
  import { type CommentaryStatus, commentary } from './commentary.svelte.js'

  interface Note {
    text: string
    icon: typeof Volume2
    class: string
  }

  // The footer is the only place that says it in full screen, where the header's toggle is gone.
  const NOTES: Record<CommentaryStatus, Note | null> = {
    off: null,
    on: { text: 'Live commentary', icon: Volume2, class: 'text-zinc-400' },
    blocked: {
      text: 'Click anywhere to resume commentary',
      icon: VolumeX,
      class: 'text-zinc-50',
    },
  }

  const note = $derived(NOTES[commentary.status])
</script>

{#if note}
  <span class={['ml-auto inline-flex items-center gap-2.5', note.class]}>
    <note.icon class="size-6 shrink-0" />
    {note.text}
  </span>
{/if}
