/**
 * Shapes.
 *
 * The outline of the foot, and the shape it makes when it is filled in.
 */
import type { Point } from './types'

/**
 * The outline of a region.
 *
 * Moore's boundary tracing: walk round the edge of the shape, always
 * turning as little as possible. It is the shortest way to write and it
 * gives the outline in order.
 */
export function traceContour(
  mask: Uint8Array,
  width: number,
  height: number,
  startX: number,
  startY: number,
): Point[] {
  const at = (x: number, y: number): number =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : mask[y * width + x]

  if (!at(startX, startY)) return []

  // The eight neighbours, starting to the left of the one we came from.
  const neighbours: [number, number][] = [
    [-1, 0],
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
  ]

  const contour: Point[] = []
  let x = startX
  let y = startY
  let direction = 0

  for (let step = 0; step < width * height * 4; step += 1) {
    contour.push({ x, y })

    let moved = false
    for (let turn = 0; turn < 8; turn += 1) {
      const index = (direction + 6 + turn) % 8
      const [dx, dy] = neighbours[index]
      if (at(x + dx, y + dy)) {
        x += dx
        y += dy
        direction = index
        moved = true
        break
      }
    }

    if (!moved) break
    if (x === startX && y === startY && contour.length > 2) break
  }

  return contour
}

/**
 * The shape that holds a set of points.
 *
 * The convex hull: the smallest shape with straight sides that has all
 * the points inside it. A foot is nearly convex, so the hull of the foot
 * is nearly the foot, and the hull is far easier to work with than the
 * outline.
 */
export function convexHull(points: Point[]): Point[] {
  if (points.length < 3) return [...points]

  const sorted = [...points].sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x))
  const cross = (o: Point, a: Point, b: Point): number =>
    (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)

  const lower: Point[] = []
  for (const point of sorted) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], point) <= 0) {
      lower.pop()
    }
    lower.push(point)
  }

  const upper: Point[] = []
  for (let i = sorted.length - 1; i >= 0; i -= 1) {
    const point = sorted[i]
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], point) <= 0) {
      upper.pop()
    }
    upper.push(point)
  }

  lower.pop()
  upper.pop()
  return lower.concat(upper)
}

/** The area of a shape, from its outline. */
export function polygonArea(points: Point[]): number {
  let total = 0
  for (let i = 0; i < points.length; i += 1) {
    const a = points[i]
    const b = points[(i + 1) % points.length]
    total += a.x * b.y - b.x * a.y
  }
  return Math.abs(total) / 2
}

/** The middle of a set of points. */
export function centroid(points: Point[]): Point {
  if (points.length === 0) return { x: 0, y: 0 }
  let x = 0
  let y = 0
  for (const point of points) {
    x += point.x
    y += point.y
  }
  return { x: x / points.length, y: y / points.length }
}

/** The furthest two points apart, which is the length of the shape. */
export function longestSpan(points: Point[]): { from: Point; to: Point; distance: number } {
  let best = { from: points[0] ?? { x: 0, y: 0 }, to: points[0] ?? { x: 0, y: 0 }, distance: 0 }
  for (let i = 0; i < points.length; i += 1) {
    for (let j = i + 1; j < points.length; j += 1) {
      const distance = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y)
      if (distance > best.distance) best = { from: points[i], to: points[j], distance }
    }
  }
  return best
}
