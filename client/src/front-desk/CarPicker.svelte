<script lang="ts">
  import { ChevronDown } from '@lucide/svelte'
  import { backOut, cubicIn } from 'svelte/easing'
  import { prefersReducedMotion } from 'svelte/motion'
  import { fly } from 'svelte/transition'
  import Tooltip from '../lib/components/Tooltip.svelte'
  import CarMenu from './CarMenu.svelte'

  interface Props {
    /** The car on the tile, or `null` when there's none (the tile is then disabled and shows "–"). */
    car: number | null
    /** The cars in the menu. */
    options: number[]
    /** The driver's own car when moving them; shown black in the menu. */
    current?: number
    /** A line above the menu's options, e.g. "Move Mia Laine to". */
    heading?: string
    /** Names the menu for screen readers, e.g. "Pick a car". */
    menuLabel: string
    /** Names the tile for screen readers. */
    label: string
    /** The hover text, and on which side of the tile it shows. */
    tooltip: string
    tooltipSide: 'top' | 'bottom'
    /** A booked car in the driver list: a black tile instead of the dashed one. */
    dark?: boolean
    /** Picked by hand: a solid border means "this exact car", dashed means "the next open one, picked for you". */
    picked?: boolean
    /** The car the tile showed before it changed under you: it rolls out while `car` drops in, and the tile turns blue. `null` when nothing changed. Must be set before `car` changes (`$effect.pre`). */
    rollFrom?: number | null
    /** The car was rejected (e.g. just taken): shown in red. */
    invalid?: boolean
    disabled?: boolean
    onpick: (car: number) => void
    /** Other drivers to swap cars with, listed in the menu (moving a booked driver only). */
    swaps?: { car: number; name: string }[]
    /** Called with the car of the driver to swap with. */
    onswap?: (car: number) => void
    /** Called when the menu opens. */
    onopen?: () => void
  }
  let {
    car,
    options,
    current,
    heading,
    menuLabel,
    label,
    tooltip,
    tooltipSide,
    dark = false,
    picked = false,
    rollFrom = null,
    invalid = false,
    disabled = false,
    onpick,
    swaps,
    onswap,
    onopen,
  }: Props = $props()

  let menuOpen = $state(false)
  let tile = $state<HTMLButtonElement>()
  const locked = $derived(disabled || car === null)
  /** Roll the number; without motion (or when nothing changed under you) it just swaps. */
  const rolling = $derived(rollFrom !== null && !prefersReducedMotion.current)

  // Closes the menu if the tile gets disabled while it's open (e.g. the connection drops).
  $effect(() => {
    if (locked) menuOpen = false
  })

  function toggle() {
    menuOpen = !menuOpen
    if (menuOpen) onopen?.()
  }

  /** Closes the menu and puts focus back on the tile, where the keyboard user was. */
  function close() {
    menuOpen = false
    tile?.focus()
  }

  function pick(next: number) {
    close()
    // Moving a driver to the car they're already on does nothing. When adding, every pick counts:
    // picking the checked car again goes back to the automatic one.
    if (current === undefined || next !== current) onpick(next)
  }

  function swap(otherCar: number) {
    close()
    onswap?.(otherCar)
  }

  /**
   * The tile's look: dark (booked) or dashed (new driver), and its current state.
   * A disabled light tile fades like the name field next to it; dark tiles fade with their row instead.
   */
  function tileClass() {
    if (dark) {
      return menuOpen
        ? 'bg-zinc-950 text-white ring-3 ring-zinc-950/18'
        : 'bg-zinc-950 text-white enabled:hover:bg-zinc-800 focus-visible:bg-zinc-800 focus-visible:ring-3 focus-visible:ring-zinc-950/10'
    }
    if (invalid) {
      return 'border-[1.5px] border-solid border-red-700 bg-white text-red-700 ring-3 ring-red-700/12'
    }
    if (rollFrom !== null) {
      return 'border-[1.5px] border-solid border-blue-600 bg-white text-blue-600 ring-3 ring-blue-600/28'
    }
    if (menuOpen) {
      return 'border-[1.5px] border-solid border-zinc-950 bg-white ring-3 ring-zinc-950/10'
    }
    return picked
      ? 'border-[1.5px] border-solid border-zinc-950 bg-white disabled:opacity-60 enabled:hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:ring-3 focus-visible:ring-zinc-950/10'
      : 'border-[1.5px] border-dashed border-zinc-500 bg-white disabled:opacity-60 enabled:hover:border-solid enabled:hover:bg-zinc-100 focus-visible:border-solid focus-visible:bg-zinc-100 focus-visible:ring-3 focus-visible:ring-zinc-950/10'
  }
</script>

<span class="relative inline-flex flex-none">
  <Tooltip text={tooltip} side={tooltipSide}>
    <button
      class={[
        'peer group relative w-10 h-8 rounded-lg font-semibold font-mono overflow-hidden cursor-pointer disabled:cursor-not-allowed transition-[color,background-color,border-color,box-shadow] outline-none',
        tileClass(),
      ]}
      type="button"
      disabled={locked}
      onclick={toggle}
      onkeydown={(e) => {
        if (e.key === 'Escape' && menuOpen) close()
      }}
      aria-haspopup="listbox"
      aria-expanded={menuOpen}
      aria-label={label}
      bind:this={tile}
    >
      <!-- A new span per car: when the car changes under you, the old number flies out downwards while the new one drops in. -->
      {#key car}
        <span
          class={[
            'absolute inset-0 grid place-items-center transition-transform duration-200 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
            !menuOpen &&
              !locked &&
              'group-hover:-translate-y-full group-focus-visible:-translate-y-full',
          ]}
          in:fly={{
            y: '-100%',
            opacity: 1,
            delay: rolling ? 120 : 0,
            duration: rolling ? 420 : 0,
            easing: backOut,
          }}
          out:fly={{
            y: '100%',
            opacity: 1,
            duration: rolling ? 260 : 0,
            easing: cubicIn,
          }}
        >
          {car ?? '–'}
        </span>
      {/key}
      <span
        aria-hidden="true"
        class={[
          'absolute inset-0 grid place-items-center translate-y-full transition-transform duration-200 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none',
          !menuOpen &&
            !locked &&
            'group-hover:translate-y-0 group-focus-visible:translate-y-0',
        ]}
      >
        <ChevronDown class="size-4" />
      </span>
    </button>
  </Tooltip>
  {#if menuOpen}
    <CarMenu
      label={menuLabel}
      {heading}
      {options}
      selected={current ?? (picked ? car : null)}
      auto={current === undefined && !picked && !invalid ? car : null}
      {current}
      onpick={pick}
      {swaps}
      onswap={swap}
      onclose={close}
    />
  {/if}
</span>
