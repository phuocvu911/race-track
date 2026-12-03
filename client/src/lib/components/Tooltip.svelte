<script lang="ts">
  import type { Snippet } from 'svelte'

  type Side = 'top' | 'bottom' | 'left' | 'right'

  interface Props {
    /** The hover text. Screen readers don't get it: the button's `aria-label` already says it. */
    text: string
    /** Where the tooltip shows, next to the button. */
    side: Side
    /**
     * The button. It needs the `peer` class: the tooltip shows on its hover (after 500 ms) or keyboard focus,
     * not while it's disabled or its menu is open (`aria-expanded`), and never on touch screens.
     */
    children: Snippet
  }
  let { text, side, children }: Props = $props()

  // Position, the 2px slide in, and the arrow, per side.
  const SIDES: Record<Side, string> = {
    top: 'bottom-full mb-2 left-1/2 -translate-x-1/2 translate-y-0.5 peer-enabled:peer-hover:translate-y-0 peer-focus-visible:translate-y-0 after:top-full after:left-1/2 after:-ml-1.25 after:border-t-zinc-950',
    bottom:
      'top-full mt-2 left-1/2 -translate-x-1/2 -translate-y-0.5 peer-enabled:peer-hover:translate-y-0 peer-focus-visible:translate-y-0 after:bottom-full after:left-1/2 after:-ml-1.25 after:border-b-zinc-950',
    left: 'right-full mr-2 top-1/2 -translate-y-1/2 translate-x-0.5 peer-enabled:peer-hover:translate-x-0 peer-focus-visible:translate-x-0 after:left-full after:top-1/2 after:-mt-1.25 after:border-l-zinc-950',
    right:
      'left-full ml-2 top-1/2 -translate-y-1/2 -translate-x-0.5 peer-enabled:peer-hover:translate-x-0 peer-focus-visible:translate-x-0 after:right-full after:top-1/2 after:-mt-1.25 after:border-r-zinc-950',
  }
</script>

<span class="relative inline-flex flex-none">
  {@render children()}
  <span
    class={[
      'absolute z-6 whitespace-nowrap rounded-md bg-zinc-950 px-2.5 py-1.5 text-xs font-medium text-zinc-50 opacity-0 pointer-events-none transition-[opacity,translate] duration-120 peer-enabled:peer-hover:opacity-100 peer-enabled:peer-hover:delay-500 peer-focus-visible:opacity-100 peer-focus-visible:delay-500 peer-aria-expanded:hidden after:absolute after:border-5 after:border-transparent after:content-[""] [@media(hover:none)]:hidden',
      SIDES[side],
    ]}
    aria-hidden="true"
  >
    {text}
  </span>
</span>
