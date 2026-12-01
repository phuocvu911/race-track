<script lang="ts">
  import { ChevronDown, Lock } from '@lucide/svelte'
  import { clock } from '../../clock.svelte.js'
  import { clearKey, unlockedStations } from '../../session.js'
  import type { StaffRole } from '../../socket.svelte.js'
  import { STATION_ICONS, STATION_NAMES } from '../../stations.js'

  /** How long a lock can be undone before the keys are deleted. */
  const UNDO_MS = 5000

  /** Stations with a saved key. `sessionStorage` isn't reactive, so this is read again after keys change. */
  let unlocked = $state(unlockedStations())
  let menu = $state<HTMLDivElement>()
  /** Whether the menu is open, kept in sync by the popover's `toggle` event; styles the trigger. */
  let open = $state(false)

  /** Whether the menu was open when Undo was pressed; the click closes it, so `undo` reopens it. Set on `pointerdown`, before the browser closes it. */
  let reopen = false

  /** Stations locked in the menu but whose keys are kept until the undo time is over. */
  let pending = $state<StaffRole[]>([])
  let timer: ReturnType<typeof setTimeout> | undefined
  /** What the menu shows: unlocked stations, minus the pending ones. */
  const visible = $derived(unlocked.filter((s) => !pending.includes(s.role)))
  const unlockedCount = $derived(visible.length)

  /** Time until `expiresAt` in whole minutes, rounded up, e.g. "12m". */
  function minutesLeft(expiresAt: number): string {
    const minutes = Math.max(0, Math.ceil((expiresAt - clock.now) / 60_000))
    return `${minutes}m`
  }

  /**
   * Deletes the pending stations' keys for real. Uses `clearKey`, not `lock()`: Home's socket is already public.
   * The list is read again before `pending` is emptied, so the rows don't flash back.
   */
  function commit() {
    pending.forEach((role) => clearKey(role))
    unlocked = unlockedStations()
    pending = []
  }

  /** Hides these stations now and deletes their keys after `UNDO_MS`. An earlier pending lock is committed first. */
  function startPending(roles: StaffRole[]) {
    if (pending.length > 0) commit()
    clearTimeout(timer)
    pending = roles
    timer = setTimeout(commit, UNDO_MS)
  }

  /** Cancels the pending lock. The keys were never deleted, so emptying `pending` brings the rows back. */
  function undo() {
    clearTimeout(timer)
    pending = []
    if (reopen) menu?.showPopover()
    reopen = false
  }

  /** Locks every station shown in the menu and closes it. */
  function lockAll() {
    startPending(visible.map((s) => s.role))
    menu?.hidePopover()
  }
</script>

<svelte:window onpagehide={commit} />

{#if unlockedCount > 0}
  <button
    class="flex items-center gap-2 h-10 px-3 rounded-lg border border-zinc-200 {open
      ? 'bg-zinc-100'
      : 'bg-white'} text-zinc-950 font-medium text-sm shadow-xs whitespace-nowrap cursor-pointer"
    type="button"
    popovertarget="lock-menu"
    aria-label="Lock screens, {unlockedCount} unlocked"
  >
    <Lock class="size-4" />
    Lock
    <ChevronDown class="size-3.5 text-zinc-500 {open ? 'rotate-180' : ''}" />
  </button>
  <div
    class="peer inset-auto top-header inset-x-0 w-full bg-white border-b border-zinc-200 rounded-b-2xl shadow-[0_12px_24px_rgba(0,0,0,0.12)] open:flex flex-col text-zinc-950 md:top-[calc(var(--spacing-header)-0.25rem)] md:left-auto md:right-6 md:w-85 md:p-1.5 md:border md:rounded-xl md:shadow-lg"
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
    {#each visible as screen (screen.role)}
      {@const Icon = STATION_ICONS[screen.role]}
      {@const name = STATION_NAMES[screen.role]}
      <div
        class="flex items-center gap-3 min-h-15 py-1.5 pr-3 pl-4 rounded-md md:gap-2.5 md:min-h-0 md:py-2 md:pr-1.5 md:pl-2.5"
      >
        <span
          class="size-9 rounded-[10px] bg-zinc-900 text-zinc-50 flex items-center justify-center flex-none md:size-8 md:rounded-lg"
          aria-hidden="true"
        >
          <Icon class="size-4" />
        </span>
        <span class="flex-1 min-w-0 flex flex-col">
          <span class="text-[15px] font-semibold md:text-sm">{name}</span>
          <span class="text-[12.5px] text-zinc-500 md:text-xs"
            >Auto-locks in {minutesLeft(screen.expiresAt)}</span
          >
        </span>
        <button
          class="h-11 px-4 rounded-lg border border-zinc-200 bg-white text-zinc-950 font-semibold text-sm cursor-pointer md:h-8 md:px-3 md:rounded-md md:text-[13px]"
          type="button"
          onclick={() => startPending([screen.role])}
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
        class="flex items-center justify-center gap-2 w-full h-11 rounded-[10px] bg-zinc-950 text-zinc-50 font-medium text-sm cursor-pointer md:h-10 md:rounded-md md:bg-zinc-900"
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
    class="hidden peer-open:block fixed inset-x-0 top-header bottom-0 bg-zinc-950/25 md:peer-open:hidden"
    aria-hidden="true"
  ></div>
{/if}

<div role="status">
  {#if pending.length > 0}
    <div
      class="fixed inset-x-3 bottom-6 z-20 flex items-center gap-2.5 h-14 pr-2 pl-4 rounded-xl border border-zinc-200 bg-white shadow-lg text-sm md:inset-x-auto md:left-1/2 md:-translate-x-1/2 md:gap-3.5 md:h-13 md:rounded-[10px]"
    >
      <Lock class="size-4" />
      <span class="flex-1 font-medium md:flex-none">
        {pending.length}
        station{pending.length === 1 ? '' : 's'}
        locked
      </span>
      <button
        class="h-11 px-4 rounded-lg border border-zinc-200 bg-white text-zinc-950 font-medium text-sm cursor-pointer md:h-9 md:px-3 md:rounded-md md:text-[13px]"
        type="button"
        onpointerdown={() => (reopen = open)}
        onclick={undo}
      >
        Undo
      </button>
    </div>
  {/if}
</div>
