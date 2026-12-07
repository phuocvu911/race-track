<script lang="ts">
  import type { Snippet } from 'svelte'
  import { clock } from '../clock.svelte.js'
  import { KEY_TTL_MS, touchKey } from '../session.js'
  import { lock, race, unlock } from '../socket.svelte.js'
  import type { StaffRole } from '../stations.js'
  import { STATION_NAMES } from '../stations.js'
  import UnlockCard from './UnlockCard.svelte'

  interface Props {
    role: StaffRole
    children: Snippet
  }

  let { role, children }: Props = $props()

  /** When this open page locks itself. Kept here rather than read from storage, so it also works when storage doesn't. */
  let expiresAt = $state<number | null>(null)

  /** Unlocking saves the key with a fresh expiry, so the time starts again. */
  $effect(() => {
    expiresAt = race.role === role ? Date.now() + KEY_TTL_MS : null
  })

  /** Locks an idle page once its time is up, as Home already shows it locked. */
  $effect(() => {
    if (expiresAt !== null && clock.now >= expiresAt) lock(role)
  })

  /** Counts a tap or key press as use, so the key expires after inactivity rather than after unlocking. */
  function touch() {
    if (race.role !== role) return
    expiresAt = Date.now() + KEY_TTL_MS
    touchKey(role)
  }
</script>

<svelte:window onpointerdown={touch} onkeydown={touch} />

{#if race.role === role}
  {@render children()}
{:else if race.unlocking === role}
  <main class="flex-1"></main>
{:else}
  <main class="flex-1 flex items-center justify-center px-4 pb-16">
    <UnlockCard
      station={STATION_NAMES[role]}
      onunlock={(key) => unlock(role, key)}
    />
  </main>
{/if}
