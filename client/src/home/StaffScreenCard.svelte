<script lang="ts">
  import { ArrowRight, Lock } from '@lucide/svelte'
  import type { Component } from 'svelte'
  import { minutesLeft } from '../lib/countdown.js'

  interface Props {
    title: string
    href: string
    icon: Component
    desc: string
    persona: string
    /** When the station's saved key expires; `null` while it's locked. */
    expiresAt: number | null
  }

  let { title, href, icon: Icon, desc, persona, expiresAt }: Props = $props()
</script>

<a
  class="flex flex-col gap-3.5 p-4 bg-white md:gap-5 md:pt-6 md:px-6 md:pb-5 border border-solid border-zinc-200 rounded-2xl box-border hover:border-zinc-400"
  {href}
  aria-label="{expiresAt === null ? 'Unlock' : 'Open'} {title}"
>
  <span class="flex flex-col gap-3 flex-1">
    <span class="flex items-center gap-3.5">
      <span
        class={[
          'w-11 h-11 rounded-xl flex items-center justify-center flex-none',
          expiresAt === null
            ? 'bg-zinc-100 text-zinc-900'
            : 'bg-zinc-900 text-zinc-50',
        ]}
        aria-hidden="true"
      >
        <Icon class="size-6" />
      </span>
      <span class="flex flex-col gap-0.5">
        <span class="font-display text-xl font-semibold">{title}</span>
        <span class="text-sm text-zinc-600">{persona}</span>
      </span>
    </span>
    <span class="text-base text-zinc-600 text-pretty">{desc}</span>
    <span
      class="pt-3.5 border-t border-solid border-zinc-100 flex items-center gap-2 text-sm text-zinc-600 mt-auto"
    >
      {#if expiresAt === null}
        <Lock class="size-3.5" />
        <span class="font-medium">Locked</span>
      {:else}
        <span class="size-2 rounded-full bg-zinc-950" aria-hidden="true"></span>
        <span>
          <span class="text-zinc-950 font-semibold">Unlocked</span>
          · auto-locks in {minutesLeft(expiresAt)}
        </span>
      {/if}
      <span
        class="ml-auto flex items-center gap-1 flex-none text-zinc-500 font-medium"
        aria-hidden="true"
      >
        {#if expiresAt === null}
          Unlock
        {/if}
        <ArrowRight class="size-4" />
      </span>
    </span>
  </span>
</a>
