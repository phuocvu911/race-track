<script lang="ts">
  import Header from '../lib/components/header/Header.svelte'
  import StaffGate from '../lib/components/StaffGate.svelte'
  import UndoToast from '../lib/components/UndoToast.svelte'
  import { emit, race } from '../lib/socket.svelte.js'
  import type { StaffRole } from '../lib/stations.js'
  import type { Session } from '../lib/types.js'
  import NewSessionButton from './NewSessionButton.svelte'
  import OnTrackCard from './OnTrackCard.svelte'
  import SessionCard from './SessionCard.svelte'
  import SessionEditor from './SessionEditor.svelte'
  import { TOAST_ICONS, type Toast } from './toast.js'

  const role: StaffRole = 'front-desk'
  const allSessions = $derived(race.state?.sessions ?? [])

  /** Sessions deleted with Undo still possible: hidden here, but not deleted on the server yet. */
  let hiddenSessionIds = $state<string[]>([])
  const sessions = $derived(
    allSessions.filter((s) => !hiddenSessionIds.includes(s.id)),
  )

  let selectedId = $state<string | null>(null)
  /** Where the selected session was in the list the last time it was there. */
  let selectedIndex = $state(0)
  const foundIndex = $derived(sessions.findIndex((s) => s.id === selectedId))
  /**
   * The clicked session. When it's gone (deleted here or elsewhere, hidden for Undo, or racing), the one that took
   * its place in the list, like the board: the next session, or the previous one if it was the last.
   */
  const selected = $derived(
    foundIndex >= 0
      ? sessions[foundIndex]
      : (sessions[Math.min(selectedIndex, sessions.length - 1)] ?? null),
  )

  // Remembers the selected session's place, and moves the selection to its neighbour once it's gone,
  // so a session added above it later doesn't shift the selection.
  $effect(() => {
    if (foundIndex >= 0) selectedIndex = foundIndex
    else if (selected) selectedId = selected.id
  })

  let toast = $state<Toast | null>(null)
  const ToastIcon = $derived(toast && TOAST_ICONS[toast.kind])

  // Drops the toast when its session is gone from the server (deleted elsewhere or racing), without committing:
  // Undo can't work anymore, and committing a session delete would only fail. `allSessions` ignores the local hiding.
  $effect(() => {
    const sessionId = toast?.sessionId
    if (sessionId && !allSessions.some((s) => s.id === sessionId)) {
      toast = null
    }
  })

  /** Shows a new toast. The previous one's change becomes final, so only the newest change can be undone. */
  function showToast(next: Toast) {
    finishToast()
    toast = next
  }

  /**
   * Hides the current toast and makes its change final. Awaited before creating a session.
   * Hidden first, so a commit that fails can show its own error toast without finishing this one twice.
   */
  async function finishToast() {
    const current = toast
    if (!current) return
    toast = null
    await current.commit?.()
  }

  function undoToast() {
    const current = toast
    toast = null
    current?.undo?.()
  }

  /** Hides the session (the selection moves to its neighbour); it's deleted on the server when the toast is finished. */
  function deleteSession(session: Session) {
    const unhide = () =>
      (hiddenSessionIds = hiddenSessionIds.filter((id) => id !== session.id))
    showToast({
      kind: 'removed',
      text: `${session.label} deleted`,
      sessionId: session.id,
      undo: () => {
        unhide()
        selectedId = session.id
      },
      commit: async () => {
        const res = await emit('frontdesk:delete-session', {
          sessionId: session.id,
        })
        // On success the server's broadcast has already removed it, so it doesn't flash back.
        unhide()
        if (!res.ok) {
          showToast({
            kind: 'error',
            text: `Couldn’t delete ${session.label}. It’s back in the list.`,
            short: `Couldn’t delete ${session.label}. It’s back.`,
          })
        }
      },
    })
    hiddenSessionIds = [...hiddenSessionIds, session.id]
  }
</script>

<svelte:window onpagehide={finishToast} />

<!-- Desktop: the page doesn't scroll; the session list and the editor scroll on their own. -->
<div class="min-h-dvh flex flex-col lg:h-dvh lg:overflow-hidden">
  <Header {role} />
  <StaffGate {role}>
    <!-- Phone and tablet: the sessions are a strip above the editor. Desktop: a list in a sidebar next to it. -->
    <div
      class="w-full max-w-300 mx-auto px-4 py-5 flex flex-col gap-5 md:px-8 md:py-6 lg:flex-1 lg:min-h-0 lg:p-8 lg:pb-0 lg:flex-row lg:gap-6"
    >
      <aside
        class="flex flex-col gap-2.5 md:gap-3 lg:w-75 lg:flex-none lg:min-h-0"
      >
        <h2
          class="flex items-center text-sm font-semibold uppercase tracking-widest text-zinc-600 lg:min-h-9"
        >
          <span class="md:hidden">Sessions</span>
          <span class="hidden md:inline">Upcoming sessions</span>
        </h2>
        <!-- On desktop this row and the scroller below are `contents`, so their children join the sidebar's column, and `order` puts the New session error right under its button. -->
        <div
          class="flex flex-wrap items-center gap-x-2 gap-y-2.5 md:gap-x-2.5 lg:contents"
        >
          <NewSessionButton
            oncreated={(id) => (selectedId = id)}
            beforecreate={finishToast}
          />
          <span
            class="flex-none w-px h-9 bg-zinc-300 md:h-11 lg:order-3 lg:w-auto lg:h-px lg:my-0.5"
            aria-hidden="true"
          ></span>
          <!-- Runs to the screen's edge, with a fade that hints there's more to scroll. -->
          <div class="relative flex-1 min-w-0 -mr-4 md:-mr-8 lg:contents">
            <span
              class="absolute inset-y-0 right-0 z-1 w-14 bg-linear-to-r from-zinc-100/0 to-zinc-100 to-85% pointer-events-none lg:hidden"
              aria-hidden="true"
            ></span>
            <!-- Focusable so the list can be scrolled from the keyboard. -->
            <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
            <div
              class="flex gap-2 overflow-x-auto p-1 pr-12 -my-1 -ml-1 [scrollbar-width:none] md:gap-2.5 lg:order-4 lg:flex-1 lg:min-h-0 lg:flex-col lg:gap-3 lg:overflow-y-auto lg:p-1 lg:pb-10 lg:-mx-1 lg:-mt-1 lg:mb-0 lg:mask-b-from-[calc(100%-3rem)] lg:focus-visible:outline-2 lg:focus-visible:outline-offset-2 lg:focus-visible:outline-blue-600 lg:rounded-xl"
              role="region"
              tabindex="0"
              aria-label="Upcoming sessions list"
            >
              <OnTrackCard />
              {#each sessions as s, i (s.id)}
                <SessionCard
                  session={s}
                  selected={selected?.id === s.id}
                  nextUp={i === 0}
                  onselect={() => (selectedId = s.id)}
                />
              {/each}
            </div>
          </div>
        </div>
      </aside>
      <main class="min-w-0 lg:flex-1 lg:min-h-0 lg:overflow-y-auto lg:pb-8">
        {#if selected}
          {#key selected.id}
            <SessionEditor
              session={selected}
              nextUp={selected.id === sessions[0]?.id}
              ondelete={() => deleteSession(selected)}
              ontoast={showToast}
              onchange={finishToast}
            />
          {/key}
        {:else}
          <div
            class="bg-white border border-zinc-200 rounded-2xl shadow-xs py-16 px-8 flex flex-col items-center gap-2 text-center"
          >
            <span class="font-display text-2xl font-semibold"
              >No Upcoming sessions</span
            >
            <span class="text-sm text-zinc-500">
              Create a session to start adding drivers.
            </span>
          </div>
        {/if}
      </main>
    </div>
  </StaffGate>
  <UndoToast
    pending={toast}
    onundo={toast?.undo && undoToast}
    onexpire={finishToast}
    error={toast?.kind === 'error'}
  >
    {#if ToastIcon}
      <ToastIcon class="size-4" />
    {/if}
    <!-- Phones get the shorter text, so it fits next to Undo. -->
    <span class="truncate md:hidden">{toast?.short ?? toast?.text}</span>
    <span class="hidden truncate md:inline">{toast?.text}</span>
  </UndoToast>
</div>
