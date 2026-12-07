import { Check, CircleAlert, Trash } from '@lucide/svelte'

/** Whether something was added or removed, or went wrong; picks the toast's icon. Errors are shown in red. */
export type ToastKind = 'added' | 'removed' | 'error'

export const TOAST_ICONS: Record<ToastKind, typeof Check> = {
  added: Check,
  removed: Trash,
  error: CircleAlert,
}

/** The Front Desk's one toast: an undoable change, or an error. A new toast makes the previous one's change final. */
export interface Toast {
  kind: ToastKind
  /** What happened, e.g. "Session 5 deleted". */
  text: string
  /** A shorter text for phones, e.g. "Mia Laine removed". Defaults to `text`. */
  short?: string
  /** The session the change belongs to. If it's deleted or starts racing, the toast is dropped, since Undo can't work anymore. */
  sessionId?: string
  /** Puts things back the way they were. Left out for errors, so there's no Undo button. */
  undo?: () => void
  /** Makes the change final: when the time is up, a new toast replaces this one, or the page closes. Leave out when the change is already final on the server. */
  commit?: () => void | Promise<void>
}
