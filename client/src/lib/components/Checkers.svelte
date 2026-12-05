<script lang="ts">
  interface Props {
    /** How many squares fit across the short side. */
    across: number
  }
  let { across }: Props = $props()

  let width = $state(0)
  let height = $state(0)

  /** Whole squares only, as close to square as the box allows, white top-left. */
  const board = $derived.by(() => {
    if (!width || !height) return null
    const square = Math.min(width, height) / across
    const along = Math.round(Math.max(width, height) / square)
    const [cols, rows] = width <= height ? [across, along] : [along, across]
    let path = ''
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++)
        if ((x + y) % 2) path += `M${x} ${y}h1v1h-1z`
    return { cols, rows, path }
  })
</script>

<!-- Fills its positioned parent and measures it, so the squares follow the parent's size. -->
<div
  class="absolute inset-0 bg-white"
  bind:clientWidth={width}
  bind:clientHeight={height}
  aria-hidden="true"
>
  {#if board}
    <svg
      class="block size-full"
      viewBox="0 0 {board.cols} {board.rows}"
      preserveAspectRatio="none"
      shape-rendering="crispEdges"
    >
      <path class="fill-zinc-950" d={board.path} />
    </svg>
  {/if}
</div>
