import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/svelte'
import { flushSync } from 'svelte'
import { Tooltip } from '../../src/index'
import RemovableButton from '../RemovableButton.svelte'
// The component source as text (Vite `?raw`), to assert on its scoped CSS rules.
import source from '../../src/components/Tooltip.svelte?raw'

function button(title: string): HTMLButtonElement {
  const el = document.createElement('button')
  el.textContent = 'i'
  el.title = title
  document.body.appendChild(el)
  return el
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 0 })
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('Tooltip', () => {
  it('shows the title of the hovered element after the delay, and claims it', async () => {
    render(Tooltip, { props: { delay: 100 } })
    const el = button('What is Kp')
    await fireEvent.pointerOver(el)
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.getAttribute('title')).toBeNull()
    expect(el.dataset.tip).toBe('What is Kp')
    vi.advanceTimersByTime(100)
    flushSync()
    const tip = screen.getByRole('tooltip')
    expect(tip.textContent).toBe('What is Kp')
    expect(el.getAttribute('aria-describedby')).toBe(tip.id)
    // jsdom has no Popover API: no `popover`, so the box shows as it always did
    expect(tip.hasAttribute('popover')).toBe(false)
  })

  it('shows at once on focus next to the element\'s own descriptions, and hides on Escape', async () => {
    render(Tooltip)
    const el = button('Source unreachable')
    el.setAttribute('aria-describedby', 'hint error')
    await fireEvent.focusIn(el)
    flushSync()
    const tip = screen.getByRole('tooltip')
    expect(tip.textContent).toBe('Source unreachable')
    expect(el.getAttribute('aria-describedby')).toBe(`hint error ${tip.id}`)
    await fireEvent.keyDown(document, { key: 'Escape' })
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.getAttribute('aria-describedby')).toBe('hint error')
  })

  it('takes away only its own id, keeping a description the app changed while it showed', async () => {
    render(Tooltip)
    const el = button('Kp index')
    el.setAttribute('aria-describedby', 'hint')
    await fireEvent.focusIn(el)
    flushSync()
    const tip = screen.getByRole('tooltip')
    // The app writes the whole attribute again, as Svelte does when an error appears
    el.setAttribute('aria-describedby', `hint error ${tip.id}`)
    await fireEvent.focusOut(el)
    flushSync()
    expect(el.getAttribute('aria-describedby')).toBe('hint error')
  })

  it('shows a tip that repeats the element\'s name without adding it as a description, read twice otherwise', async () => {
    render(Tooltip)
    const labelled = button('Close')
    labelled.setAttribute('aria-label', 'close')
    labelled.setAttribute('aria-describedby', 'hint')
    await fireEvent.focusIn(labelled)
    flushSync()
    expect(screen.getByRole('tooltip').textContent).toBe('Close')
    expect(labelled.getAttribute('aria-describedby')).toBe('hint')
    await fireEvent.focusOut(labelled)
    const heading = document.createElement('span')
    heading.id = 'heading'
    heading.textContent = 'Solar wind'
    document.body.appendChild(heading)
    const byOthers = button('Solar  wind')
    byOthers.setAttribute('aria-labelledby', 'heading')
    await fireEvent.focusIn(byOthers)
    flushSync()
    expect(byOthers.hasAttribute('aria-describedby')).toBe(false)
    await fireEvent.focusOut(byOthers)
    const ownText = button('Export')
    ownText.textContent = ' Export '
    await fireEvent.focusIn(ownText)
    flushSync()
    expect(ownText.hasAttribute('aria-describedby')).toBe(false)
    await fireEvent.focusOut(ownText)
    // A tip that says more than the name is still its description
    const more = button('Close the panel')
    more.setAttribute('aria-label', 'Close')
    await fireEvent.focusIn(more)
    flushSync()
    expect(more.getAttribute('aria-describedby')).toBe(screen.getByRole('tooltip').id)
  })

  it('follows a title the app writes again while it shows, and hides when it is emptied (#104)', async () => {
    render(Tooltip)
    const el = button('Close panel')
    el.setAttribute('aria-label', 'Side panel')
    await fireEvent.focusIn(el)
    flushSync()
    const tip = screen.getByRole('tooltip')
    // The click flips the state and the framework sets the title again
    el.setAttribute('title', 'Open panel')
    await Promise.resolve()
    flushSync()
    expect(tip.textContent).toBe('Open panel')
    expect(el.dataset.tip).toBe('Open panel')
    expect(el.hasAttribute('title')).toBe(false)
    expect(el.getAttribute('aria-describedby')).toBe(tip.id)
    el.setAttribute('title', '')
    await Promise.resolve()
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.hasAttribute('aria-describedby')).toBe(false)
    // Hidden, it watches nothing: the next title waits for the next hover or focus
    el.setAttribute('title', 'Close panel')
    await Promise.resolve()
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.getAttribute('title')).toBe('Close panel')
  })

  it('hides on pointerdown and on pointerout, and ignores elements without a title', async () => {
    render(Tooltip, { props: { delay: 0 } })
    const el = button('Details')
    await fireEvent.pointerOver(el)
    vi.advanceTimersByTime(0)
    flushSync()
    expect(screen.getByRole('tooltip')).not.toBeNull()
    await fireEvent.pointerDown(el)
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.hasAttribute('aria-describedby')).toBe(false)
    const plain = document.createElement('span')
    document.body.appendChild(plain)
    await fireEvent.pointerOver(plain)
    vi.advanceTimersByTime(0)
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('stays silent on touch: no tooltip from a finger, nor from the focus a tap gives', async () => {
    render(Tooltip, { props: { delay: 0 } })
    const el = button('Only for a pointer that hovers')
    await fireEvent.pointerOver(el, { pointerType: 'touch' })
    vi.advanceTimersByTime(0)
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.getAttribute('title')).toBe('Only for a pointer that hovers')
    await fireEvent.pointerDown(el, { pointerType: 'touch' })
    await fireEvent.focusIn(el)
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    vi.advanceTimersByTime(1000)
    await fireEvent.focusIn(el)
    flushSync()
    expect(screen.getByRole('tooltip').textContent).toBe('Only for a pointer that hovers')
  })

  it('shows its box as a manual popover, in the top layer, where the browser has the Popover API', async () => {
    // jsdom has no Popover API: the method is given here, and since it opens
    // nothing, jsdom keeps the closed popover hidden (`hidden: true` finds it)
    const showPopover = vi.fn()
    const own = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'showPopover')
    Object.defineProperty(HTMLElement.prototype, 'showPopover', { value: showPopover, configurable: true, writable: true })
    try {
      render(Tooltip)
      await fireEvent.focusIn(button('Zoom in'))
      flushSync()
      const tip = screen.getByRole('tooltip', { hidden: true })
      expect(tip.getAttribute('popover')).toBe('manual')
      expect(showPopover).toHaveBeenCalledOnce()
      expect(showPopover.mock.contexts[0]).toBe(tip)
    } finally {
      if (own) Object.defineProperty(HTMLElement.prototype, 'showPopover', own)
      else delete (HTMLElement.prototype as Partial<HTMLElement>).showPopover
    }
  })

  it('hides when an element enters or leaves fullscreen, since a box shown before would stay under it', async () => {
    render(Tooltip)
    const el = button('Back to the whole disc')
    await fireEvent.focusIn(el)
    flushSync()
    expect(screen.getByRole('tooltip')).not.toBeNull()
    document.dispatchEvent(new Event('fullscreenchange'))
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.hasAttribute('aria-describedby')).toBe(false)
  })

  it('centers a box narrower than maxWidth on its element, by the width of its text', async () => {
    // jsdom lays nothing out: the element's place and the box's size are given,
    // and the frame runs after the box is drawn, as in a browser
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return 0 })
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(84)
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(28)
    render(Tooltip)
    const el = button('Zoom in')
    el.getBoundingClientRect = () => ({ left: 187, top: 100, width: 26, height: 26 }) as DOMRect
    await fireEvent.focusIn(el)
    flushSync()
    frames.forEach((frame) => frame(0))
    flushSync()
    const tip = screen.getByRole('tooltip')
    expect(tip.style.left).toBe(`${187 + 26 / 2 - 84 / 2}px`)
    expect(tip.style.top).toBe(`${100 + 26 + 8}px`)
    // Measured as wide as its text wherever it stood, even near the window's edge
    expect(source).toContain('width: max-content;')
  })

  it('hides without an error when the app removes the focused element', async () => {
    // Chrome sends focusout from inside the removal, jsdom does not: it is sent here
    const remove = Element.prototype.remove
    vi.spyOn(Element.prototype, 'remove').mockImplementation(function (this: Element) {
      if (this === document.activeElement) this.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
      remove.call(this)
    })
    render(Tooltip)
    const { rerender } = render(RemovableButton)
    const el = screen.getByRole('button')
    el.focus()
    flushSync()
    expect(screen.getByRole('tooltip').textContent).toBe('Whole disc')
    await rerender({ there: false })
    await Promise.resolve()
    flushSync()
    expect(el.isConnected).toBe(false)
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.hasAttribute('aria-describedby')).toBe(false)
  })

  it('stays on the element that takes the focus in the same step, and leaves the one before', async () => {
    render(Tooltip)
    const [first, second] = [button('First'), button('Second')]
    first.focus()
    second.focus()
    await Promise.resolve()
    flushSync()
    const tip = screen.getByRole('tooltip')
    expect(tip.textContent).toBe('Second')
    expect(second.getAttribute('aria-describedby')).toBe(tip.id)
    expect(first.hasAttribute('aria-describedby')).toBe(false)
    // Blurred and focused again at once, it keeps its tooltip
    second.blur()
    second.focus()
    await Promise.resolve()
    flushSync()
    expect(screen.getByRole('tooltip').textContent).toBe('Second')
  })

  it('hides at the next pointerover when the hovered element is gone, since no pointerout comes', async () => {
    render(Tooltip, { props: { delay: 0 } })
    const el = button('Whole disc')
    await fireEvent.pointerOver(el)
    vi.advanceTimersByTime(0)
    flushSync()
    expect(screen.getByRole('tooltip')).not.toBeNull()
    el.remove()
    await fireEvent.pointerOver(document.body)
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
    expect(el.hasAttribute('aria-describedby')).toBe(false)
  })

  it('shows nothing for an element removed before the delay is over', async () => {
    render(Tooltip, { props: { delay: 100 } })
    const el = button('Whole disc')
    await fireEvent.pointerOver(el)
    el.remove()
    vi.advanceTimersByTime(100)
    flushSync()
    expect(screen.queryByRole('tooltip')).toBeNull()
  })

  it('finds the title on an ancestor of the hovered node', async () => {
    render(Tooltip, { props: { delay: 0 } })
    const el = button('Ancestor title')
    const inner = document.createElement('span')
    inner.textContent = 'x'
    el.appendChild(inner)
    await fireEvent.pointerOver(inner)
    vi.advanceTimersByTime(0)
    flushSync()
    expect(screen.getByRole('tooltip').textContent).toBe('Ancestor title')
  })
})
