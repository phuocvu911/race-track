<script lang="ts">
  import { formatLap } from '../lib/countdown.js'
  import type { Driver } from '../lib/types.js'

  interface Props {
    driver: Driver
    /** `null` until the driver has a lap time: there's nothing to rank them by yet. */
    position: number | null
  }

  let { driver, position }: Props = $props()
</script>

<!-- The cells of one row: the <li> around them is in Standings, where `animate:flip` has to sit. -->
<span
  class={[
    'font-display text-[2.5rem] font-bold',
    position === null
      ? 'text-zinc-600'
      : position === 1
        ? 'text-zinc-50'
        : 'text-zinc-500',
  ]}
>
  {position ?? '–'}
</span>
<span
  class="flex items-center justify-center w-22 h-15 rounded-xl bg-zinc-50 text-zinc-950 font-mono font-bold text-[2.125rem]"
>
  <span class="sr-only">Car</span>
  {driver.carNumber}
</span>
<span class="text-[2.5rem] font-medium truncate">{driver.name}</span>
<span
  class={[
    'text-right font-mono font-medium text-[2.5rem]',
    driver.laps > 0 ? 'text-zinc-400' : 'text-zinc-600',
  ]}
>
  {driver.laps > 0 ? driver.laps : '–'}
</span>
<span
  class={[
    'text-right font-mono font-bold text-[2.5rem] tabular-nums',
    driver.fastestLapMs === null ? 'text-zinc-600' : 'text-zinc-50',
  ]}
>
  {driver.fastestLapMs === null ? '–' : formatLap(driver.fastestLapMs)}
</span>
