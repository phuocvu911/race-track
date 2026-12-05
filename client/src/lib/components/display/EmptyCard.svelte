<script lang="ts">
  import { WifiOff } from '@lucide/svelte'

  interface Props {
    title: string
    body: string
    /** Shows the Wi-Fi-off icon, for connection trouble. */
    offline?: boolean
  }

  let { title, body, offline = false }: Props = $props()
</script>

<section
  class="flex-1 min-h-0 flex flex-col items-center justify-center gap-4 text-center rounded-3xl border border-zinc-800 bg-zinc-900"
  role="status"
>
  {#if offline}
    <WifiOff class="size-16 text-zinc-500" />
  {/if}
  <span class="text-[3.5rem] font-semibold tracking-[-0.02em]">{title}</span>
  <span class="text-[1.75rem] text-zinc-400">{body}</span>
</section>
