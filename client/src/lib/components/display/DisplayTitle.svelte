<script lang="ts">
  import { isConnecting } from '../../connection.js'
  import Skeleton from '../Skeleton.svelte'

  interface Props {
    /** The small label above, e.g. "Leaderboard". */
    eyebrow: string
    /** Only ever a name: a session, or the track when there's none. */
    title: string
  }

  let { eyebrow, title }: Props = $props()
</script>

<div class="flex flex-col gap-2.5 min-w-0">
  <span
    class="text-[1.625rem] font-semibold uppercase tracking-widest text-zinc-400"
    >{eyebrow}</span
  >
  {#if isConnecting()}
    <Skeleton class="w-115 h-20 rounded-2xl" />
  {:else}
    <h1
      class="font-display text-[5rem] font-semibold leading-none tracking-[-0.02em] truncate"
    >
      {title}
    </h1>
  {/if}
</div>
