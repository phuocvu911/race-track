<script lang="ts">
  import type { Snippet } from 'svelte'
  import { touchKey } from '../session.js'
  import { race, unlock } from '../socket.svelte.js'
  import type { StaffRole } from '../stations.js'
  import { STATION_NAMES } from '../stations.js'
  import UnlockCard from './UnlockCard.svelte'

  interface Props {
    role: StaffRole
    children: Snippet
  }

  let { role, children }: Props = $props()

  /** Counts a tap or key press as use, so the key expires after inactivity rather than after unlocking. */
  function touch() {
    if (race.role === role) touchKey(role)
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
