<script lang="ts">
  import { raceClock } from '../../lib/countdown.js'

  const { time, counting, left } = $derived(raceClock())
</script>

<!-- The live race clock, like the real screen; sized to the card's width (`cqw`), as the real one is to the screen. -->
<span
  class="size-full @container flex flex-col items-center justify-center gap-2.5"
>
  <span
    class={[
      'font-mono font-bold leading-none tracking-tighter tabular-nums text-[15cqw]',
      counting ? 'text-zinc-50' : 'text-zinc-500',
    ]}
    >{time}</span
  >
  <span class="w-3/5 h-1 rounded-full bg-zinc-800 flex">
    <span
      class={['rounded-full', counting ? 'bg-zinc-100' : 'bg-zinc-500']}
      style:width="{left * 100}%"
    ></span>
  </span>
</span>
