<script lang="ts">
  import { ChevronDown, Lock } from '@lucide/svelte'
  import { minutesLeft } from '../../countdown.js'
  import {
    commitLocks,
    lockStations,
    locks,
    undoLocks,
  } from '../../locks.svelte.js'
  import { STATION_ICONS, STATION_NAMES } from '../../stations.js'
  import UndoToast from '../UndoToast.svelte'

  let menu = $state<HTMLDivElement>()
  /** Whether the menu is open, kept in sync by the popover's `toggle` event; styles the trigger. */
  let open = $state(false)

  /** Whether the menu was open when Undo was pressed; the click closes it, so `undo` reopens it. Set on `pointerdown`, before the browser closes it. */
  let reopen = false

  const unlockedCount = $derived(locks.unlocked.length)

  // An open popover removed from the page closes without a `toggle` event, so `open` would stay true.
  $effect(() => {
    if (unlockedCount === 0) open = false
  })

  function undo() {
    undoLocks()
    if (reopen) menu?.showPopover()
    reopen = false
  }

  /** Locks every station shown in the menu and closes it. */
  function lockAll() {
    lockStations(locks.unlocked.map((s) => s.role))
    menu?.hidePopover()
  }
</script>

<svelte:window onpagehide={commitLocks} />

{#if unlockedCount > 0}
  <button
    class="flex items-center gap-2 h-10 px-3 rounded-lg border border-zinc-200 {open
      ? 'bg-zinc-100 hover:bg-zinc-200'
      : 'bg-white hover:bg-zinc-100'} text-zinc-950 font-medium text-sm shadow-xs whitespace-nowrap cursor-pointer"
    type="button"
    popovertarget="lock-menu"
    aria-label="Lock screens, {unlockedCount} unlocked"
  >
    <Lock class="size-4" />
    Lock
    <ChevronDown
      class="size-3.5 text-zinc-500 transition-transform duration-150 motion-reduce:transition-none {open
        ? 'rotate-180'
        : ''}"
    />
  </button>
  <!--
    Opens like shadcn's dropdown: fades in while growing from 95%, out of its corner by the button (top right; the top edge on
    phones). `starting:` is where it starts from, and `transition-discrete` keeps it on screen while it animates closed.
  -->
  <div
    class="peer inset-auto top-header inset-x-0 w-full bg-white border-b border-zinc-200 rounded-b-2xl shadow-xl open:flex flex-col text-zinc-950 origin-top opacity-0 scale-95 open:opacity-100 open:scale-100 starting:open:opacity-0 starting:open:scale-95 transition-[opacity,scale,display,overlay] transition-discrete duration-150 ease-out motion-reduce:transition-none md:top-[calc(var(--spacing-header)-0.25rem)] md:left-auto md:right-6 md:w-85 md:p-1.5 md:border md:rounded-xl md:shadow-lg md:origin-top-right"
    id="lock-menu"
    popover
    bind:this={menu}
    ontoggle={(e) => (open = e.newState === 'open')}
  >
    <span
      class="pt-3 px-4 pb-1 text-xs font-semibold text-zinc-500 md:pt-2 md:px-2.5 md:pb-1.5"
    >
      Unlocked on this device
    </span>
    {#each locks.unlocked as screen (screen.role)}
      {@const Icon = STATION_ICONS[screen.role]}
      {@const name = STATION_NAMES[screen.role]}
      <div
        class="flex items-center gap-3 min-h-15 py-1.5 pr-3 pl-4 rounded-md md:gap-2.5 md:min-h-0 md:py-2 md:pr-1.5 md:pl-2.5"
      >
        <span
          class="size-9 rounded-xl bg-zinc-900 text-zinc-50 flex items-center justify-center flex-none md:size-8 md:rounded-lg"
          aria-hidden="true"
        >
          <Icon class="size-4" />
        </span>
        <span class="flex-1 min-w-0 flex flex-col">
          <span class="font-semibold md:text-sm">{name}</span>
          <span class="text-xs text-zinc-500"
            >Auto-locks in {minutesLeft(screen.expiresAt)}</span
          >
        </span>
        <button
          class="h-11 px-4 rounded-lg border border-zinc-200 bg-white text-zinc-950 font-semibold text-sm cursor-pointer hover:bg-zinc-100 md:h-8 md:px-3 md:rounded-md"
          type="button"
          onclick={() => lockStations([screen.role])}
          aria-label="Lock {name}"
        >
          Lock
        </button>
      </div>
    {/each}
    <div
      class="pt-2.5 px-3 pb-3 border-t border-zinc-100 md:mt-1.5 md:-mx-1.5 md:px-1.5 md:pt-1.5 md:pb-0"
    >
      <button
        class="flex items-center justify-center gap-2 w-full h-11 rounded-xl bg-zinc-950 text-zinc-50 font-medium text-sm cursor-pointer hover:bg-zinc-800 md:h-10 md:rounded-md md:bg-zinc-900 md:hover:bg-zinc-800"
        type="button"
        onclick={lockAll}
      >
        <Lock class="size-4" />
        Lock all screens
      </button>
    </div>
  </div>
  <!-- Phone only: dims the page under the open menu and catches the tap that closes it, so it doesn't reach what's underneath. -->
  <div
    class="hidden peer-open:block fixed inset-x-0 top-header bottom-0 bg-zinc-950/25 opacity-0 peer-open:opacity-100 starting:peer-open:opacity-0 transition-[opacity,display] transition-discrete duration-150 motion-reduce:transition-none md:peer-open:hidden"
    aria-hidden="true"
  ></div>
{/if}

<UndoToast
  pending={locks.pending.length > 0 ? locks.pending : null}
  onundo={undo}
  onexpire={commitLocks}
  onundopointerdown={() => (reopen = open)}
>
  <Lock class="size-4" />
  <span>
    {locks.pending.length}
    station{locks.pending.length === 1 ? '' : 's'}
    locked
  </span>
</UndoToast>
