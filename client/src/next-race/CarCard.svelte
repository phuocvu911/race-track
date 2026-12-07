<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import { blur } from 'svelte/transition'

  interface Props {
    car: number
    /** The driver in this car; left out for a car nobody's booked. */
    name?: string
    /** A smaller number, to make room for the paddock banner. */
    compact?: boolean
  }

  let { car, name, compact = false }: Props = $props()

  /** Long names step down a size before they're cut off with "…", so most fit on one line. */
  const nameSize = $derived(
    !name || name.length <= 14
      ? 'text-[2.75rem]'
      : name.length <= 17
        ? 'text-4xl'
        : 'text-3xl',
  )

  /** The old number blurs out as the new one blurs in, about where swapped cards cross mid-glide. */
  const swap = $derived({
    delay: prefersReducedMotion.current ? 0 : 50,
    duration: prefersReducedMotion.current ? 0 : 70,
    amount: 8,
  })
</script>

<!-- The card's contents: the <li> around them is in CarGrid, where `animate:` has to sit. Hidden from screen readers; the <li> has the label. -->
<span
  class={[
    'text-xl font-semibold leading-6 uppercase tracking-widest',
    name ? 'text-zinc-400' : 'text-zinc-600',
  ]}
  aria-hidden="true"
  >Car</span
>
<!-- A one-cell grid, so the leaving and arriving numbers overlap instead of sitting side by side. -->
<span
  class={[
    'mt-3 grid font-mono font-bold leading-[0.9] tracking-[-0.04em] tabular-nums',
    compact ? 'text-9xl' : 'text-[11.25rem]',
  ]}
  aria-hidden="true"
>
  {#key car}
    <span class="[grid-area:1/1]" in:blur={swap} out:blur={swap}>{car}</span>
  {/key}
</span>
<span class="mt-auto h-14 flex items-end min-w-0" aria-hidden="true">
  {#if name}
    <span class="min-w-0 font-semibold leading-tight truncate {nameSize}"
      >{name}</span
    >
  {:else}
    <span class="text-3xl font-medium leading-tight text-zinc-500">Open</span>
  {/if}
</span>
