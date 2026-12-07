<script lang="ts">
  import type { Snippet } from 'svelte'

  type Side = 'top' | 'bottom' | 'left' | 'right'
  type Tone = 'dark' | 'light'

  interface Props {
    /** The hover text. Screen readers don't get it: the button's `aria-label` already says it. */
    text: string
    /** Where the tooltip shows, next to the button. */
    side: Side
    /** Dark on light pages (the default), light on dark ones. */
    tone?: Tone
    /** A key that does the same, shown after the text, e.g. "M". */
    shortcut?: string
    /**
     * The button. It needs the `peer` class: the tooltip shows on its hover (after 500 ms) or keyboard focus,
     * not while it's disabled or its menu is open (`aria-expanded`), and never on touch screens.
     */
    children: Snippet
  }
  let { text, side, tone = 'dark', shortcut, children }: Props = $props()

  // Position, the 2px slide in, and the arrow, per side. The arrow takes the bubble's colour from --tip.
  const SIDES: Record<Side, string> = {
    top: 'bottom-full mb-2 left-1/2 -translate-x-1/2 translate-y-0.5 peer-enabled:peer-hover:translate-y-0 peer-focus-visible:translate-y-0 after:top-full after:left-1/2 after:-ml-1.25 after:border-t-(color:--tip)',
    bottom:
      'top-full mt-2 left-1/2 -translate-x-1/2 -translate-y-0.5 peer-enabled:peer-hover:translate-y-0 peer-focus-visible:translate-y-0 after:bottom-full after:left-1/2 after:-ml-1.25 after:border-b-(color:--tip)',
    left: 'right-full mr-2 top-1/2 -translate-y-1/2 translate-x-0.5 peer-enabled:peer-hover:translate-x-0 peer-focus-visible:translate-x-0 after:left-full after:top-1/2 after:-mt-1.25 after:border-l-(color:--tip)',
    right:
      'left-full ml-2 top-1/2 -translate-y-1/2 -translate-x-0.5 peer-enabled:peer-hover:translate-x-0 peer-focus-visible:translate-x-0 after:right-full after:top-1/2 after:-mt-1.25 after:border-r-(color:--tip)',
  }

  const TONES: Record<Tone, { bubble: string; kbd: string }> = {
    dark: {
      bubble: '[--tip:var(--color-zinc-950)] text-zinc-50',
      kbd: 'bg-zinc-800 text-zinc-400',
    },
    light: {
      bubble: '[--tip:var(--color-zinc-50)] text-zinc-950',
      kbd: 'bg-zinc-200 text-zinc-600',
    },
  }
</script>

<span class="relative inline-flex flex-none">
  {@render children()}
  <span
    class={[
      'absolute z-6 inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-(--tip) px-2.5 py-1.5 text-xs font-medium opacity-0 pointer-events-none transition-[opacity,translate] duration-120 peer-enabled:peer-hover:opacity-100 peer-enabled:peer-hover:delay-500 peer-focus-visible:opacity-100 peer-focus-visible:delay-500 peer-aria-expanded:hidden after:absolute after:border-5 after:border-transparent after:content-[""] [@media(hover:none)]:hidden',
      SIDES[side],
      TONES[tone].bubble,
      shortcut && 'pr-2',
    ]}
    aria-hidden="true"
  >
    {text}
    {#if shortcut}
      <kbd
        class={[
          'inline-flex items-center justify-center h-4.5 min-w-4.5 px-1 rounded font-sans text-[0.6875rem] font-medium',
          TONES[tone].kbd,
        ]}
        >{shortcut}</kbd
      >
    {/if}
  </span>
</span>
