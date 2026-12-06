<script lang="ts">
  import { ArrowLeft, Maximize } from '@lucide/svelte'
  import type { Snippet } from 'svelte'
  import { DISPLAY_NAMES, type Display } from '../../displays.js'
  import {
    canFullscreen,
    enterFullscreen,
    fullscreen,
  } from '../../fullscreen.svelte.js'

  interface Props {
    /** Which display this is; its name goes after "Home /". */
    display: Display
    /** Page controls before Full screen, e.g. the Leaderboard's commentary toggle. */
    actions?: Snippet
  }

  let { display, actions }: Props = $props()

  /** F goes full screen, unless it's part of a shortcut like CTRL+F. The displays have no text fields, so typing isn't checked. */
  function onkeydown(event: KeyboardEvent) {
    if (event.key.toLowerCase() !== 'f' || event.repeat) return
    if (event.ctrlKey || event.metaKey || event.altKey) return
    enterFullscreen()
  }
</script>

<svelte:window onkeydown={canFullscreen ? onkeydown : undefined} />

<!-- Windowed only: in full screen the display shows nothing but its content. -->
{#if !fullscreen.active}
  <header
    class="flex items-center gap-3 h-16 px-6 bg-zinc-950 border-b border-zinc-800"
  >
    <span
      class="flex items-center gap-1.5 min-w-0 text-base leading-tight whitespace-nowrap"
    >
      <a
        class="flex items-center gap-1 font-medium text-zinc-400 shrink-0 transition-colors hover:text-zinc-50 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        href="/"
      >
        <ArrowLeft class="size-4" />Home
      </a>
      <span class="text-zinc-600" aria-hidden="true">/</span>
      <span class="font-bold truncate">{DISPLAY_NAMES[display]}</span>
    </span>
    <div class="ml-auto flex items-center gap-3">
      {@render actions?.()}
      {#if actions && canFullscreen}
        <span class="w-px h-5 mx-1 bg-zinc-800" aria-hidden="true"></span>
      {/if}
      {#if canFullscreen}
        <button
          type="button"
          class="inline-flex items-center gap-1.75 h-10 pl-3 pr-2.5 rounded-lg border border-white/15 bg-white/4.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors hover:bg-white/7.5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-blue-600"
          aria-keyshortcuts="F"
          onclick={enterFullscreen}
        >
          <Maximize class="size-4" />
          Full screen
          <kbd
            class="inline-flex items-center justify-center h-5 min-w-5 px-1 rounded-md bg-zinc-800 text-zinc-400 font-sans text-xs font-medium"
            aria-hidden="true"
            >F</kbd
          >
        </button>
      {/if}
    </div>
  </header>
{/if}
