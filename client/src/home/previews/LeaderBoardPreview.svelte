<!-- Rows of position, driver and fastest lap; the leader's row is brighter. Spans, since it sits inside the card's link text. -->
<span class="size-full p-3.5 flex flex-col gap-1.75">
  {#each { length: 5 }, i}
    <span class="flex items-center gap-2">
      <span
        class={[
          'w-3.5 h-1.5 rounded-full',
          i === 0 ? 'bg-zinc-400' : 'bg-zinc-600',
        ]}
      ></span>
      <span
        class={[
          'flex-1 h-1.5 rounded-full',
          i === 0 ? 'bg-zinc-100' : 'bg-zinc-500',
        ]}
      ></span>
      <span
        class={[
          'w-7.5 h-1.5 rounded-full',
          i === 0 ? 'bg-zinc-400' : 'bg-zinc-600',
        ]}
      ></span>
    </span>
  {/each}
</span>
