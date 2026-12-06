<script lang="ts">
  import { Lock } from '@lucide/svelte'
  import { lock } from '../../socket.svelte.js'
  import type { StaffRole } from '../../stations.js'
  import { STATION_NAMES } from '../../stations.js'

  interface Props {
    role: StaffRole
  }

  let { role }: Props = $props()
</script>

<a
  class="flex items-center gap-2 h-10 px-3 rounded-lg border border-zinc-200 bg-white text-zinc-950 font-medium text-sm shadow-xs whitespace-nowrap hover:bg-zinc-100"
  aria-label="Lock {STATION_NAMES[role]}"
  href="/"
  onclick={() => lock(role)}
>
  <Lock class="size-4" />
  Lock
</a>
