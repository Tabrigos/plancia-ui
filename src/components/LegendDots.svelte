<script lang="ts" module>
  export interface LegendDot<Id extends string = string> {
    color: string
    label: string
    /** Opacity of the dot (contours, faint elements) */
    opacity?: number
    title?: string
    /** What `onisolate` and `ontoggle` name the item by; its label when absent */
    id?: Id
    /** With `ontoggle`: what the dot stands for is hidden */
    hidden?: boolean
  }
</script>

<script lang="ts" generics="Id extends string = string">
  /**
   * Dot legend: what the colors drawn elsewhere mean (on the globe, on a
   * canvas). Wraps by itself when the items do not fit on one line. With
   * `ontoggle` it also commands what it names: each item is a button that
   * hides or shows its layer, and pointing at it isolates the layer. What is
   * hidden and what is isolated stay the app's, which draws the layers.
   */
  let { items, label, ontoggle, onisolate }: {
    items: LegendDot<Id>[]
    label?: string
    /** Makes the legend interactive: the item to hide or show, on click, tap, Enter or Space */
    ontoggle?: (id: Id) => void
    /** With `ontoggle`: the item under the mouse or the keyboard focus, `null` when it goes; never on a tap */
    onisolate?: (id: Id | null) => void
  } = $props()

  // Without an id the label stands in: exact while Id is a string, so a narrower Id wants its ids
  const idOf = (item: LegendDot<Id>): Id => item.id ?? (item.label as Id)
  // Remembered so that only the item that isolated can release: clicking B
  // takes the focus from A, and must not undo what the mouse on B just asked
  let isolated: Id | null = null

  function isolate(id: Id): void {
    isolated = id
    onisolate?.(id)
  }
  function release(id: Id): void {
    if (isolated !== id) return
    isolated = null
    onisolate?.(null)
  }
  // A finger has no way out: a layer isolated by a tap would stay isolated.
  // So no touch pointer, nor the focus a tap leaves, which the browser does not show
  function enter(event: PointerEvent, id: Id): void {
    if (event.pointerType !== 'touch') isolate(id)
  }
  function focus(event: FocusEvent, id: Id): void {
    if ((event.currentTarget as HTMLElement).matches(':focus-visible')) isolate(id)
  }
  // An item that goes away under the pointer (its panel closes) sends no leave
  function releaseWhenGone(_: HTMLElement, id: Id) {
    return { destroy: () => release(id) }
  }
</script>

{#snippet dot(item: LegendDot, hollow: boolean)}
  <i style="{hollow ? `border:1px solid ${item.color}` : `background:${item.color}`}{item.opacity != null ? `;opacity:${item.opacity}` : ''}"></i>{item.label}
{/snippet}

{#if ontoggle}
  <div class="p-legend-dots" role="group" aria-label={label}>
    {#each items as it (idOf(it))}
      {@const id = idOf(it)}
      <button type="button" class:off={it.hidden} aria-pressed={!it.hidden} title={it.title} use:releaseWhenGone={id}
              onclick={() => ontoggle(id)} onpointerenter={(event) => enter(event, id)} onpointerleave={() => release(id)}
              onfocus={(event) => focus(event, id)} onblur={() => release(id)}>{@render dot(it, it.hidden ?? false)}</button>
    {/each}
  </div>
{:else}
  <div class="p-legend-dots" role="list" aria-label={label}>
    {#each items as it (idOf(it))}
      <span role="listitem" title={it.title}>{@render dot(it, false)}</span>
    {/each}
  </div>
{/if}

<style>
  .p-legend-dots {
    display: flex; flex-wrap: wrap; gap: 3px 10px;
    margin-top: 6px;
    font-size: var(--p-t11); color: var(--p-text-dim);
  }
  .p-legend-dots span, .p-legend-dots button { display: inline-flex; align-items: center; gap: 5px; }
  /* The padding widens the target into the gap, the margin keeps the dots where a static legend has them */
  .p-legend-dots button {
    min-width: var(--p-tap-h); min-height: var(--p-tap-h); margin: 0 -4px; padding: 0 4px;
    border: 0; border-radius: var(--p-r1); background: none; font: inherit; color: inherit; text-align: start; cursor: pointer;
  }
  .p-legend-dots button.off { text-decoration: line-through; }
  i { width: 7px; height: 7px; border-radius: 50%; flex: none; }
  /* Hover only for a pointer that hovers: on touch a tap would leave it stuck */
  @media (hover: hover) {
    .p-legend-dots button:hover { background: var(--p-hover); color: var(--p-text); }
  }
</style>
