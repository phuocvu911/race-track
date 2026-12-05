<script lang="ts">
  interface Props {
    /** Size and corner radius, e.g. `w-37.5 h-7.5 rounded-xl`. */
    class: string
  }

  let { class: className }: Props = $props()
</script>

<!-- Has no radius of its own: a caller's `rounded-*` wouldn't reliably win over it. -->
<span
  class="block bg-zinc-800 animate-pulse motion-reduce:animate-none {className}"
  aria-hidden="true"
></span>
