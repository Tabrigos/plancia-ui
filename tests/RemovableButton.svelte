<script lang="ts">
  // A button the app takes away by its own state, as a layout does under a
  // breakpoint: the removal runs inside Svelte's update, where writing state throws
  let { there = true }: { there?: boolean } = $props()
</script>

{#if there}<button title="Whole disc">i</button>{/if}
