<script lang="ts">
  import { Check } from '@lucide/svelte'

  interface Props {
    /** Names the list for screen readers, e.g. "Pick a car". */
    label: string
    /** A line above the options, e.g. "Move Mia Laine to". */
    heading?: string
    /** The cars to choose from. */
    options: number[]
    /** The chosen car: highlighted, with a check. */
    selected: number | null
    /** The driver's own car when moving them: shown as a black tile, like in the list. */
    current?: number
    onpick: (car: number) => void
    /** Other drivers to swap cars with, under "Swap cars with". Left out when picking a car for a new driver. */
    swaps?: { car: number; name: string }[]
    /** Called with the car of the driver to swap with. */
    onswap?: (car: number) => void
    /** Called on Esc or a click outside the menu. */
    onclose: () => void
  }
  let {
    label,
    heading,
    options,
    selected,
    current,
    onpick,
    swaps = [],
    onswap,
    onclose,
  }: Props = $props()

  let list = $state<HTMLDivElement>()

  // Focus the chosen car (or the first) when the menu opens, so the arrow keys work right away.
  $effect(() => {
    const chosen = list?.querySelector<HTMLButtonElement>(
      '[aria-selected="true"]',
    )
    ;(chosen ?? list?.querySelector('button'))?.focus()
  })

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      onclose()
      return
    }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const buttons = [...(list?.querySelectorAll('button') ?? [])]
    const i = buttons.indexOf(document.activeElement as HTMLButtonElement)
    const step = e.key === 'ArrowDown' ? 1 : -1
    // Wraps around at both ends.
    buttons[(i + step + buttons.length) % buttons.length]?.focus()
  }
</script>

<!-- Catches the click outside, so it closes the menu without also pressing what's underneath. Keyboard users close with Esc. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<!-- `cursor-auto` here and on the menu: the cursor is inherited, and in a draggable driver row it would otherwise be the grab hand. -->
<div class="fixed inset-0 z-5 cursor-auto" onclick={onclose}></div>
<div
  class={[
    'absolute left-0 top-full mt-1.5 z-6 cursor-auto rounded-xl border border-zinc-200 bg-white shadow-xl overflow-hidden',
    heading ? 'w-60' : 'w-50',
  ]}
  role="listbox"
  aria-label={label}
  tabindex="-1"
  bind:this={list}
  {onkeydown}
>
  {#if heading}
    <div class="px-3 pt-2 pb-1 text-xs font-semibold text-zinc-500">
      {heading}
    </div>
  {/if}
  <div class="p-1">
    {#each options as option (option)}
      <button
        class="flex items-center gap-2.5 w-full h-9 px-2 rounded-md text-sm font-medium text-left cursor-pointer outline-none hover:bg-zinc-100 focus-visible:bg-zinc-100 aria-selected:bg-zinc-100"
        type="button"
        role="option"
        aria-selected={option === selected}
        onclick={() => onpick(option)}
      >
        <span
          class={[
            'flex-none grid place-items-center w-7 h-6 rounded-md font-mono font-semibold text-xs',
            option === current
              ? 'bg-zinc-950 text-white'
              : 'border-[1.5px] border-dashed border-zinc-500',
          ]}
        >
          {option}
        </span>
        <span class="flex-1">Car {option}</span>
        {#if option === selected}
          <Check class="size-4" />
        {/if}
      </button>
    {/each}
  </div>
  {#if swaps.length > 0}
    <div class="h-px mb-1 bg-zinc-100"></div>
    <div class="px-3 py-1 text-xs font-semibold text-zinc-500">
      Swap cars with
    </div>
    <div class="px-1 pb-1">
      {#each swaps as swap (swap.car)}
        <button
          class="flex items-center gap-2.5 w-full h-9 px-2 rounded-md text-sm font-medium text-left cursor-pointer outline-none hover:bg-zinc-100 focus-visible:bg-zinc-100"
          type="button"
          role="option"
          aria-selected="false"
          aria-label="Swap cars with {swap.name}, car {swap.car}"
          onclick={() => onswap?.(swap.car)}
        >
          <span
            class="flex-none grid place-items-center w-7 h-6 rounded-md bg-zinc-950 text-white font-mono font-semibold text-xs"
          >
            {swap.car}
          </span>
          <span class="flex-1 min-w-0 truncate">{swap.name}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>
