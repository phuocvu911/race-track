<script lang="ts">
  interface Props {
    car: number
  }
  let { car }: Props = $props()
</script>

<!-- A car with no driver this session: keeps its slot, dashed like Front Desk's open car. Nothing to tap, so hidden from screen readers. -->
<div
  aria-hidden="true"
  class="min-w-0 min-h-0 @container-size flex flex-col justify-between py-2.5 px-3 border-[1.5px] border-dashed border-zinc-300 rounded-2xl text-zinc-300 md:py-4 md:px-4.5"
>
  <span
    class="short-tile:hidden text-xs font-semibold uppercase tracking-widest text-zinc-400"
  >
    Car
  </span>
  <span class="flex-1 min-h-0 w-full @container-size flex items-center">
    <span
      class="font-mono text-[length:min(85cqh,8rem)] font-bold leading-none tracking-tighter"
    >
      {car}
    </span>
  </span>
  <span
    class="short-tile:hidden text-sm font-medium text-zinc-500 md:text-base"
  >
    Open
  </span>
</div>
