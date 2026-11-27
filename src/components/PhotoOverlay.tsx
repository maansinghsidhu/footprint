import { useRef, useState } from 'react'
import type { Point, Quad } from '@/vision/types'

/**
 * The photograph, with the marks on it.
 *
 * The heel and the toe are handles that can be dragged, because the app
 * cannot always be sure where the end of a toe is, and a finger on the
 * picture is more sure than any algorithm. The corners of the reference can
 * be dragged too, for when the reference was not found.
 */
export function PhotoOverlay({
  dataUrl,
  width,
  height,
  heel,
  toe,
  quad,
  onHeel,
  onToe,
  onQuad,
}: {
  dataUrl: string
  /** The width of the picture, in its own pixels. */
  width: number
  /** The height of the picture, in its own pixels. */
  height: number
  heel: Point | null
  toe: Point | null
  quad: Quad | null
  onHeel: (point: Point) => void
  onToe: (point: Point) => void
  onQuad: (quad: Quad) => void
}) {
  const frame = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<string | null>(null)

  // The picture is shown as wide as the screen allows, and the marks are
  // put on it as a share of the picture, so they stay in the right place
  // whatever size the picture is shown at.
  const toPicture = (event: React.PointerEvent): Point => {
    const box = frame.current?.getBoundingClientRect()
    if (!box || box.width === 0) return { x: 0, y: 0 }
    return {
      x: ((event.clientX - box.left) / box.width) * width,
      y: ((event.clientY - box.top) / box.height) * height,
    }
  }

  const start = (name: string) => (event: React.PointerEvent) => {
    event.preventDefault()
    ;(event.target as Element).setPointerCapture?.(event.pointerId)
    setDrag(name)
  }

  const move = (event: React.PointerEvent) => {
    if (!drag) return
    const point = toPicture(event)
    if (drag === 'heel') onHeel(point)
    else if (drag === 'toe') onToe(point)
    else if (drag === 'quad' && quad) {
      // The corner that was grabbed moves, and the one opposite it moves the
      // same way, so the reference keeps its shape.
      const corners = [quad.origin, quad.along, quad.opposite, quad.across]
      const index = Number(drag.split(':')[1] ?? 0)
      const before = corners[index]
      const after = corners[(index + 2) % 4]
      const dx = point.x - before.x
      const dy = point.y - before.y
      corners[index] = point
      corners[(index + 2) % 4] = { x: after.x + dx, y: after.y + dy }
      onQuad({
        origin: corners[0],
        along: corners[1],
        opposite: corners[2],
        across: corners[3],
      })
    }
  }

  const stop = () => setDrag(null)

  const handle = (name: string, point: Point | null, colour: string, label: string) => {
    if (!point) return null
    return (
      <button
        type="button"
        aria-label={label}
        data-testid={`handle-${name}`}
        onPointerDown={start(name)}
        onPointerMove={move}
        onPointerUp={stop}
        onPointerCancel={stop}
        className="absolute -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full border-2 border-white/80 bg-ink-950/70 text-[10px] font-bold text-white shadow-lg"
        style={{ left: `${(point.x / width) * 100}%`, top: `${(point.y / height) * 100}%` }}
      >
        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: colour }}
          aria-hidden="true"
        />
      </button>
    )
  }

  return (
    <div
      ref={frame}
      className="relative w-full touch-none select-none overflow-hidden rounded-xl border border-ink-800 bg-ink-950"
      onPointerMove={move}
      onPointerUp={stop}
      onPointerCancel={stop}
      data-testid="photo-overlay"
    >
      <img src={dataUrl} alt="The photograph of the foot" className="block w-full" />

      {quad &&
        (
          [
            ['quad:0', quad.origin],
            ['quad:1', quad.along],
            ['quad:2', quad.opposite],
            ['quad:3', quad.across],
          ] as [string, Point][]
        ).map(([name, point]) =>
          handle(name, point, '#60a5fa', 'Move this corner of the reference'),
        )}

      {handle('heel', heel, '#f87171', 'Move the heel')}
      {handle('toe', toe, '#4ade80', 'Move the longest toe')}
    </div>
  )
}
