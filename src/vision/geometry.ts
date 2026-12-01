/**
 * Geometry.
 *
 * The shape of a rectangle when it is not straight on, the long axis of a
 * shape, and where two lines cross.
 */
import { convexHull } from './contour'
import type { Point, Quad } from './types'

/** A rectangle, and how big it is. */
export interface MinimumRectangle {
  /** The four corners, in order. */
  corners: Point[]
  /** The length of the long side. */
  width: number
  /** The length of the short side. */
  height: number
  /** How big it is altogether. */
  area: number
  /** The angle of the long side, in radians. */
  angle: number
}

/**
 * The smallest rectangle that holds a set of points.
 *
 * Every edge of the hull is tried as a direction, and the rectangle that
 * fits along it is measured. The smallest of those is the answer. It is
 * the "rotating calipers" method, and it is exact.
 */
export function minimumRectangle(points: Point[]): MinimumRectangle | null {
  const hull = convexHull(points)
  if (hull.length < 3) return null

  let best: MinimumRectangle | null = null

  for (let i = 0; i < hull.length; i += 1) {
    const a = hull[i]
    const b = hull[(i + 1) % hull.length]
    const dx = b.x - a.x
    const dy = b.y - a.y
    const length = Math.hypot(dx, dy)
    if (length < 1e-9) continue

    const ux = dx / length
    const uy = dy / length

    let low = Infinity
    let high = -Infinity
    let lowSide = Infinity
    let highSide = -Infinity

    for (const point of hull) {
      const along = point.x * ux + point.y * uy
      const across = -point.x * uy + point.y * ux
      if (along < low) low = along
      if (along > high) high = along
      if (across < lowSide) lowSide = across
      if (across > highSide) highSide = across
    }

    const area = (high - low) * (highSide - lowSide)
    if (!best || area < best.area) {
      // The corners, in the frame of the rectangle: the first corner is
      // the one where both the along and the across are at their lowest.
      const corner = (along: number, across: number): Point => ({
        x: along * ux - across * uy,
        y: along * uy + across * ux,
      })
      const corners = [
        corner(low, lowSide),
        corner(high, lowSide),
        corner(high, highSide),
        corner(low, highSide),
      ]
      const alongSpan = high - low
      const acrossSpan = highSide - lowSide

      // The long side has to come first, so that the corner at the origin
      // is the one the long side starts at.
      const longFirst = alongSpan >= acrossSpan

      best = {
        corners: longFirst ? corners : [corners[3], corners[0], corners[1], corners[2]],
        width: Math.max(alongSpan, acrossSpan),
        height: Math.min(alongSpan, acrossSpan),
        area,
        angle: longFirst ? Math.atan2(dy, dx) : Math.atan2(-ux, uy),
      }
    }
  }

  return best
}

/** The long axis of a shape, found from how the points are spread out. */
export interface Axis {
  /** The middle of the shape. */
  centre: Point
  /** A unit vector along the long axis. */
  along: Point
  /** A unit vector across it. */
  across: Point
  /** How long the shape is along the axis, in pixels. */
  span: number
  /** How wide it is across, in pixels. */
  width: number
}

/**
 * The long axis of a shape.
 *
 * The direction in which the points are most spread out. A foot is long
 * and narrow, so that direction is the length of the foot.
 */
export function principalAxis(points: Point[]): Axis | null {
  if (points.length < 3) return null

  let cx = 0
  let cy = 0
  for (const point of points) {
    cx += point.x
    cy += point.y
  }
  cx /= points.length
  cy /= points.length

  let sxx = 0
  let syy = 0
  let sxy = 0
  for (const point of points) {
    const dx = point.x - cx
    const dy = point.y - cy
    sxx += dx * dx
    syy += dy * dy
    sxy += dx * dy
  }

  // The angle of the direction the points are most spread out in.
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  const along = { x: Math.cos(angle), y: Math.sin(angle) }
  const across = { x: -Math.sin(angle), y: Math.cos(angle) }

  let low = Infinity
  let high = -Infinity
  let lowSide = Infinity
  let highSide = -Infinity

  for (const point of points) {
    const t = point.x * along.x + point.y * along.y
    const s = point.x * across.x + point.y * across.y
    if (t < low) low = t
    if (t > high) high = t
    if (s < lowSide) lowSide = s
    if (s > highSide) highSide = s
  }

  return {
    centre: { x: cx, y: cy },
    along,
    across,
    span: high - low,
    width: highSide - lowSide,
  }
}

/** A straight line, written as y = a x + b. */
export interface Line {
  a: number
  b: number
}

/**
 * The straight line that fits a set of points best.
 *
 * The usual least squares line. It is used to sharpen the corners of the
 * reference, which are found roughly and then tidied up.
 */
export function fitLine(points: Point[]): Line | null {
  if (points.length < 2) return null

  let sx = 0
  let sy = 0
  let sxx = 0
  let sxy = 0

  for (const point of points) {
    sx += point.x
    sy += point.y
    sxx += point.x * point.x
    sxy += point.x * point.y
  }

  const count = points.length
  const denominator = count * sxx - sx * sx
  if (Math.abs(denominator) < 1e-12) return null

  const a = (count * sxy - sx * sy) / denominator
  const b = (sy - a * sx) / count
  return { a, b }
}

/** Where two lines cross. */
export function intersect(one: Line, other: Line): Point | null {
  const denominator = one.a - other.a
  if (Math.abs(denominator) < 1e-12) return null
  const x = (other.b - one.b) / denominator
  return { x, y: one.a * x + one.b }
}

/** The distance from a point to a line. */
export function distanceToLine(point: Point, line: Line): number {
  return Math.abs(line.a * point.x - point.y + line.b) / Math.hypot(line.a, 1)
}

/** The point on a line nearest to another point. */
export function closestOnLine(point: Point, line: Line): Point {
  const x = (point.x + line.a * point.y - line.b) / (1 + line.a * line.a)
  return { x, y: line.a * x + line.b }
}

/** The corners of a quadrilateral, in order, from four points in any order. */
export function orderCorners(points: Point[]): [Point, Point, Point, Point] | null {
  if (points.length !== 4) return null

  const sorted = [...points].sort((a, b) => a.x + a.y - (b.x + b.y))
  const [topLeft, bottomRight] = [sorted[0], sorted[3]]
  const rest = [sorted[1], sorted[2]]
  const [topRight, bottomLeft] =
    rest[0].x > rest[1].x ? [rest[0], rest[1]] : [rest[1], rest[0]]

  return [topLeft, topRight, bottomRight, bottomLeft]
}

/** Four ordered points as a quadrilateral. */
export function toQuad(points: [Point, Point, Point, Point]): Quad {
  return {
    origin: points[0],
    along: points[1],
    opposite: points[2],
    across: points[3],
  }
}

/** The four corners of a quadrilateral, in order. */
export function quadPoints(quad: Quad): [Point, Point, Point, Point] {
  return [quad.origin, quad.along, quad.opposite, quad.across]
}

/** Move a single corner (0..3) of a quadrilateral without shifting the others. */
export function moveQuadCorner(quad: Quad, index: number, point: Point): Quad {
  const corners = quadPoints(quad)
  if (!Number.isInteger(index) || index < 0 || index >= corners.length) return quad
  corners[index] = point
  return toQuad(corners)
}
