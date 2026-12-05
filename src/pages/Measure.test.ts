// @vitest-environment jsdom
import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { photograph } from '@/vision/synthetic'
import { CARD_MM, fallbackCardQuad } from '@/vision/detect'

const mockPhoto = photograph({ pixelsPerMm: 3.2, withCard: false })

vi.mock('@/lib/photo', () => ({
  readPhoto: vi.fn(async () => ({
    pixels: mockPhoto,
    dataUrl: 'data:image/jpeg;base64,stub',
    width: mockPhoto.width,
    height: mockPhoto.height,
  })),
}))

import { AuthProvider } from '@/auth/AuthContext'
import { ConvertProvider } from '@/state/ConvertContext'
import { EntitlementProvider } from '@/state/EntitlementContext'
import { PreferencesProvider } from '@/state/PreferencesContext'
import { MeasurePage } from './Measure'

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

describe('MeasurePage fallback quad initialization', () => {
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

  it('initializes a fallback card quad, shows blue handles, and recomputes on corner drag', async () => {
    act(() => {
      root.render(
        createElement(
          PreferencesProvider,
          null,
          createElement(
            EntitlementProvider,
            null,
            createElement(
              AuthProvider,
              null,
              createElement(
                ConvertProvider,
                null,
                createElement(MeasurePage, { onNavigate: vi.fn() }),
              ),
            ),
          ),
        ),
      )
    })

    const input = container.querySelector('[data-testid="camera"]') as HTMLInputElement
    expect(input).not.toBeNull()

    const file = new File(['stub'], 'foot.jpg', { type: 'image/jpeg' })
    Object.defineProperty(input, 'files', { value: [file], configurable: true })

    await act(async () => {
      input.dispatchEvent(new Event('change', { bubbles: true }))
    })

    // All four blue reference corner handles must appear even when no card was detected.
    for (const index of [0, 1, 2, 3]) {
      expect(container.querySelector(`[data-testid="handle-quad:${index}"]`)).not.toBeNull()
    }

    // Non-fatal status hint guides the user to drag the four blue corners onto the card.
    const hint = container.querySelector('[data-testid="measure-error"]')
    expect(hint?.textContent).toContain('blue corners')

    // Verify fallback handle positions match the centered CARD_MM aspect ratio quad.
    const expectedQuad = fallbackCardQuad(mockPhoto.width, mockPhoto.height)
    const handle0 = container.querySelector('[data-testid="handle-quad:0"]') as HTMLElement
    expect(parseFloat(handle0.style.left)).toBeCloseTo(
      (expectedQuad.origin.x / mockPhoto.width) * 100,
      2,
    )
    expect(parseFloat(handle0.style.top)).toBeCloseTo(
      (expectedQuad.origin.y / mockPhoto.height) * 100,
      2,
    )

    // Dragging the four blue corners onto the paper's card area recomputes the measurement.
    const overlay = container.querySelector('[data-testid="photo-overlay"]')!
    overlay.getBoundingClientRect = () =>
      ({
        left: 0,
        top: 0,
        width: mockPhoto.width,
        height: mockPhoto.height,
        right: mockPhoto.width,
        bottom: mockPhoto.height,
        x: 0,
        y: 0,
        toJSON: () => ({}),
      }) as DOMRect

    const cardWidthPx = CARD_MM.width * 3.2
    const cardHeightPx = CARD_MM.height * 3.2
    const targetCorners = [
      { x: 680, y: 820 },
      { x: 680 + cardWidthPx, y: 820 },
      { x: 680 + cardWidthPx, y: 820 + cardHeightPx },
      { x: 680, y: 820 + cardHeightPx },
    ]
    const initialCorners = [
      expectedQuad.origin,
      expectedQuad.along,
      expectedQuad.opposite,
      expectedQuad.across,
    ]

    for (let index = 0; index < 4; index += 1) {
      const handle = container.querySelector(`[data-testid="handle-quad:${index}"]`) as HTMLElement
      const start = initialCorners[index]
      const target = targetCorners[index]
      act(() => {
        dispatchPointer(handle, 'pointerdown', { clientX: start.x, clientY: start.y })
      })
      act(() => {
        dispatchPointer(handle, 'pointermove', { clientX: target.x, clientY: target.y })
        dispatchPointer(handle, 'pointerup', { clientX: target.x, clientY: target.y })
      })
      expect(parseFloat(handle.style.left)).toBeCloseTo((target.x / mockPhoto.width) * 100, 2)
    }

    const lengthEl = container.querySelector('[data-testid="measure-length"]')
    expect(lengthEl).not.toBeNull()
    expect(lengthEl?.textContent).toContain('27')
  })
})
