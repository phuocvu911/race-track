<script lang="ts" module>
  /** The connection bar's id, so a paused control can point at it (`aria-describedby`) to say why. Only in the page while the bar shows. */
  export const STATUS_BAR_ID = 'connection-status'
</script>

<script lang="ts">
  import { Check, LoaderCircle, WifiOff } from '@lucide/svelte'
  import type { Component } from 'svelte'
  import { cubicIn, cubicOut } from 'svelte/easing'
  import { prefersReducedMotion } from 'svelte/motion'
  import { fly } from 'svelte/transition'
  import { clock } from '../../clock.svelte.js'
  import { type Connection, race } from '../../socket.svelte.js'

  type Bar = {
    icon: Component<{ class?: string }>
    /** Spins the icon while it's retrying. */
    spin?: boolean
    title: string
    titleShort?: string
    message: string
    messageShort?: string
    /** Replaces the message on an unlocked staff station, where the buttons stop working too. */
    staff?: { message: string; messageShort?: string }
    tone: 'dark' | 'blue'
  }

  const TONE: Record<Bar['tone'], { bar: string; message: string }> = {
    dark: { bar: 'bg-zinc-900', message: 'text-zinc-400' },
    blue: { bar: 'bg-blue-600', message: 'text-blue-100' },
  }

  const BARS: Record<Connection, Bar | null> = {
    idle: null,
    connecting: null,
    connected: null,
    denied: null,
    reconnecting: {
      icon: LoaderCircle,
      spin: true,
      title: 'Reconnecting…',
      message: 'Race info may be out of date.',
      messageShort: 'Info may be out of date.',
      staff: {
        message: 'Changes are paused until it’s back.',
        messageShort: 'Changes paused.',
      },
      tone: 'dark',
    },
    unreachable: {
      icon: LoaderCircle,
      spin: true,
      title: "Can't reach the race server.",
      titleShort: "Can't reach the server.",
      message: 'Retrying…',
      staff: {
        message: 'Changes are paused. Retrying…',
        messageShort: 'Changes paused.',
      },
      tone: 'dark',
    },
    offline: {
      icon: WifiOff,
      title: 'This device is offline.',
      titleShort: 'Device offline.',
      message: "Check the Wi-Fi. We'll reconnect automatically.",
      messageShort: 'Check the Wi-Fi.',
      staff: {
        message: 'Check the Wi-Fi. Changes are paused until it’s back.',
        messageShort: 'Changes paused.',
      },
      tone: 'dark',
    },
  }

  const BACK_ONLINE_MS = 3000
  const BACK: Bar = {
    icon: Check,
    title: 'Back online.',
    message: 'Race info is up to date.',
    messageShort: 'Up to date.',
    tone: 'blue',
  }
  const showBack = $derived(
    race.reconnectedAt !== null &&
      clock.now - race.reconnectedAt < BACK_ONLINE_MS,
  )

  const bar = $derived(BARS[race.connection] ?? (showBack ? BACK : null))
  /** The message to show: the staff version once a station is unlocked, if the bar has one. */
  const text = $derived(
    bar && race.role !== 'public' && bar.staff ? bar.staff : bar,
  )

  /** Slides the bar down from under the header, and back up a little quicker. Without motion it just appears. */
  function slide(node: Element, leaving: boolean) {
    return fly(node, {
      y: '-100%',
      opacity: 1,
      duration: prefersReducedMotion.current ? 0 : leaving ? 180 : 240,
      easing: leaving ? cubicIn : cubicOut,
    })
  }
</script>

<!--
  Clips the bar so it slides out from under the header instead of over it; the bottom padding leaves room for its shadow.
  Clicks pass through the empty space to the page.
-->
<div
  class="absolute top-full inset-x-0 overflow-hidden pb-4 pointer-events-none"
  role="status"
>
  {#if bar}
    {@const tone = TONE[bar.tone]}
    <div
      id={STATUS_BAR_ID}
      class="h-9 flex items-center gap-2 pr-2 pl-4 md:pl-6 {tone.bar} text-zinc-50 text-sm shadow-[0_4px_12px_rgba(0,0,0,0.15)] whitespace-nowrap pointer-events-auto transition-colors duration-300"
      in:slide={false}
      out:slide={true}
    >
      <bar.icon
        class="size-3.5 {bar.spin
          ? 'animate-spin motion-reduce:animate-none'
          : ''}"
      />
      <b class="font-semibold">
        <span class="sm:hidden">{bar.titleShort ?? bar.title}</span>
        <span class="hidden sm:inline">{bar.title}</span>
      </b>
      <span class="{tone.message} truncate">
        <span class="sm:hidden">{text?.messageShort ?? text?.message}</span>
        <span class="hidden sm:inline">{text?.message}</span>
      </span>
    </div>
  {/if}
</div>
