import { backOut, cubicIn } from 'svelte/easing'
import { prefersReducedMotion } from 'svelte/motion'
import { scale } from 'svelte/transition'

/** With reduced motion it only fades, without growing or shrinking. */
function start() {
  return prefersReducedMotion.current ? 1 : 0.9
}

/** Grows in from 90% with a slight overshoot, fading in. Use as `in:popIn`. */
export function popIn(node: Element) {
  return scale(node, { start: start(), duration: 350, easing: backOut })
}

/** Shrinks to 90% while fading out, quicker than it came in. Use as `out:popOut`. */
export function popOut(node: Element) {
  return scale(node, { start: start(), duration: 150, easing: cubicIn })
}
