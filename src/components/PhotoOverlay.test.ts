// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PhotoOverlay } from './PhotoOverlay'
import type { Quad } from '@/vision/types'

function dispatchPointer(
  target: Element,
  type: string,
  coords: { clientX: number; clientY: number },
): void {
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: coords.clientX,
    clientY: coords.clientY,
  })
  Object.defineProperty(event, 'pointerId', { value: 1 })
  target.dispatchEvent(event)
}

describe('PhotoOverlay quad corner drag', () => {
  let container: HTMLDivElement
  let root: Root

  beforeEach(() => {
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
  })

  afterEach(() => {
    act(() => {
      root.unmount()
    })
    container.remove()
  })

  it('updates the dragged quad:N corner without moving the opposite corner', () => {
    const initialQuad: Quad = {
      origin: { x: 100, y: 100 },
      along: { x: 300, y: 100 },
      opposite: { x: 300, y: 200 },
      across: { x: 100, y: 200 },
    }
    const onQuad = vi.fn<(quad: Quad) => void>()

    act(() => {
      root.render(
        createElement(PhotoOverlay, {
          dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
          width: 1000,
          height: 1000,
          heel: null,
          toe: null,
          quad: initialQuad,
          onHeel: vi.fn(),
          onToe: vi.fn(),
          onQuad,
        }),
      )
    })

    const overlay = container.querySelector('[data-testid="photo-overlay"]')!
    overlay.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: 500,
        height: 500,
        right: 500,
        bottom: 500,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect

    const handle0 = container.querySelector('[data-testid="handle-quad:0"]')!
    const handle2 = container.querySelector('[data-testid="handle-quad:2"]')!
    expect(handle0).not.toBeNull()
    expect(handle2).not.toBeNull()

    // Drag quad:0 from (50, 50) in DOM -> (75, 80) in DOM => (150, 160) in picture pixels.
    act(() => {
      dispatchPointer(handle0, 'pointerdown', { clientX: 50, clientY: 50 })
    })
    act(() => {
      dispatchPointer(handle0, 'pointermove', { clientX: 75, clientY: 80 })
      dispatchPointer(handle0, 'pointerup', { clientX: 75, clientY: 80 })
    })

    expect(onQuad).toHaveBeenCalled()
    expect(onQuad).toHaveBeenLastCalledWith({
      origin: { x: 150, y: 160 },
      along: initialQuad.along,
      opposite: initialQuad.opposite,
      across: initialQuad.across,
    })
    const callsAfterFirst = onQuad.mock.calls.length

    // Drag quad:2 to (220, 210) in DOM => (440, 420) in picture pixels.
    act(() => {
      dispatchPointer(handle2, 'pointerdown', { clientX: 150, clientY: 100 })
    })
    act(() => {
      dispatchPointer(handle2, 'pointermove', { clientX: 220, clientY: 210 })
      dispatchPointer(handle2, 'pointerup', { clientX: 220, clientY: 210 })
    })

    expect(onQuad.mock.calls.length).toBeGreaterThan(callsAfterFirst)
    expect(onQuad).toHaveBeenLastCalledWith({
      origin: initialQuad.origin,
      along: initialQuad.along,
      opposite: { x: 440, y: 420 },
      across: initialQuad.across,
    })
  })
})
