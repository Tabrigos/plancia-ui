import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/svelte'
import { LegendDots } from '../../src/index'

describe('LegendDots', () => {
  it('renders one dot per item, in a named list', () => {
    render(LegendDots, {
      props: {
        label: 'Field line colors',
        items: [
          { color: '#38bdf8', label: 'closed' },
          { color: '#ef4444', label: 'SAA contour', opacity: 0.7, title: 'From the IGRF-14 model' },
        ],
      },
    })
    expect(screen.getByRole('list', { name: 'Field line colors' })).not.toBeNull()
    const items = screen.getAllByRole('listitem')
    expect(items.length).toBe(2)
    expect(items[0].textContent?.trim()).toBe('closed')
    const dots = items.map((item) => item.querySelector('i') as HTMLElement)
    expect(dots[0].style.background).toBe('rgb(56, 189, 248)')
    expect(dots[0].style.opacity).toBe('')
    expect(dots[1].style.background).toBe('rgb(239, 68, 68)')
    expect(dots[1].style.opacity).toBe('0.7')
    expect(items[1].title).toBe('From the IGRF-14 model')
  })

  it('stays a list without ontoggle, whatever the items say', () => {
    render(LegendDots, { props: { items: [{ id: 'tail', color: '#a78bfa', label: 'tail', hidden: true }], onisolate: vi.fn() } })
    expect(screen.queryByRole('button')).toBeNull()
    expect((screen.getByRole('listitem').querySelector('i') as HTMLElement).style.background).toBe('rgb(167, 139, 250)')
  })
})

describe('LegendDots, interactive', () => {
  const closed = { id: 'closed', color: '#38bdf8', label: 'closed lines' }
  const open = { id: 'open', color: '#fbbf24', label: 'open lines', title: 'Field lines open to the wind' }
  const plain = { color: '#a78bfa', label: 'tail' }

  function legend(items: object[] = [closed, open, plain]) {
    const ontoggle = vi.fn()
    const onisolate = vi.fn()
    const view = render(LegendDots, { props: { label: 'Scene layers', items, ontoggle, onisolate } as never })
    return { ...view, ontoggle, onisolate, button: (name: string) => screen.getByRole('button', { name }) }
  }

  it('is a named group of buttons, pressed while their layer shows', () => {
    const { button } = legend([closed, { ...open, hidden: true }])
    expect(screen.getByRole('group', { name: 'Scene layers' })).not.toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
    expect(button('closed lines').getAttribute('aria-pressed')).toBe('true')
    expect(button('open lines').getAttribute('aria-pressed')).toBe('false')
    expect(button('open lines').title).toBe('Field lines open to the wind')
  })

  it('keeps a hidden item in its place, its dot hollow', () => {
    const { button } = legend([{ ...closed, hidden: true }, open])
    expect(screen.getAllByRole('button').map((item) => item.textContent?.trim())).toEqual(['closed lines', 'open lines'])
    const dot = (name: string) => button(name).querySelector('i') as HTMLElement
    expect(dot('closed lines').style.background).toBe('')
    expect(dot('closed lines').style.borderColor).toBe('rgb(56, 189, 248)')
    expect(dot('open lines').style.background).toBe('rgb(251, 191, 36)')
  })

  it('names the toggled item by its id, by its label without one', async () => {
    const { button, ontoggle } = legend()
    await fireEvent.click(button('open lines'))
    await fireEvent.click(button('tail'))
    expect(ontoggle.mock.calls).toEqual([['open'], ['tail']])
  })

  it('leaves what is hidden to the app', async () => {
    const { button } = legend()
    await fireEvent.click(button('closed lines'))
    expect(button('closed lines').getAttribute('aria-pressed')).toBe('true')
  })

  it('isolates under the mouse, until it leaves', async () => {
    const { button, onisolate } = legend()
    await fireEvent.pointerEnter(button('closed lines'), { pointerType: 'mouse' })
    await fireEvent.pointerLeave(button('closed lines'), { pointerType: 'mouse' })
    await fireEvent.pointerEnter(button('tail'), { pointerType: 'mouse' })
    expect(onisolate.mock.calls).toEqual([['closed'], [null], ['tail']])
  })

  it('isolates under the keyboard focus, until it goes', async () => {
    const { button, onisolate } = legend()
    const item = button('open lines')
    vi.spyOn(item, 'matches').mockImplementation((selector) => selector === ':focus-visible')
    await fireEvent.focus(item)
    await fireEvent.blur(item)
    expect(onisolate.mock.calls).toEqual([['open'], [null]])
  })

  it('says once that nothing is isolated any more', async () => {
    const { button, onisolate, unmount } = legend()
    const item = button('closed lines')
    await fireEvent.pointerEnter(item, { pointerType: 'mouse' })
    await fireEvent.pointerLeave(item, { pointerType: 'mouse' })
    await fireEvent.blur(item)
    unmount()
    expect(onisolate.mock.calls).toEqual([['closed'], [null]])
  })

  it('isolates nothing on a tap, which has no way out', async () => {
    const { button, onisolate, ontoggle } = legend()
    const item = button('closed lines')
    // The focus a tap leaves behind is not one the browser shows
    vi.spyOn(item, 'matches').mockReturnValue(false)
    await fireEvent.pointerEnter(item, { pointerType: 'touch' })
    await fireEvent.focus(item)
    await fireEvent.click(item)
    await fireEvent.pointerLeave(item, { pointerType: 'touch' })
    await fireEvent.blur(item)
    expect(ontoggle).toHaveBeenCalledWith('closed')
    expect(onisolate).not.toHaveBeenCalled()
  })

  it('keeps the item under the mouse isolated when another loses the focus', async () => {
    const { button, onisolate } = legend()
    const clicked = button('closed lines')
    vi.spyOn(clicked, 'matches').mockReturnValue(false)
    await fireEvent.focus(clicked)
    await fireEvent.pointerEnter(button('open lines'), { pointerType: 'mouse' })
    await fireEvent.blur(clicked)
    expect(onisolate.mock.calls).toEqual([['open']])
  })

  it('isolates nothing any more when the isolated item goes away', async () => {
    const { button, onisolate, rerender } = legend()
    await fireEvent.pointerEnter(button('open lines'), { pointerType: 'mouse' })
    await rerender({ items: [closed, plain] } as never)
    expect(onisolate.mock.calls).toEqual([['open'], [null]])
  })

  it('isolates nothing any more when the legend goes away', async () => {
    const { button, onisolate, unmount } = legend()
    await fireEvent.pointerEnter(button('open lines'), { pointerType: 'mouse' })
    unmount()
    expect(onisolate.mock.calls).toEqual([['open'], [null]])
  })
})
