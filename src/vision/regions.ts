/**
 * Regions of a picture.
 *
 * A mask is a picture of ones and zeros. This finds the bits of it that
 * belong together, and moves the edges of those bits about, which is how
 * a hole in a shape is closed and a speck of noise is taken away.
 */
import type { Regions } from './types'

/**
 * Find the parts of a mask that touch each other.
 *
 * Two passes: one to label what can be reached, and one to join the labels
 * that turned out to be the same part.
 */
export function connectedComponents(mask: Uint8Array, width: number, height: number): Regions {
  const labels = new Int32Array(width * height)
  const parent: number[] = [0]
  let next = 1

  const find = (label: number): number => {
    let root = label
    while (parent[root] !== root) root = parent[root]
    let walk = label
    while (parent[walk] !== root) {
      const nextWalk = parent[walk]
      parent[walk] = root
      walk = nextWalk
    }
    return root
  }

  const join = (a: number, b: number): void => {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA !== rootB) parent[Math.max(rootA, rootB)] = Math.min(rootA, rootB)
  }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = y * width + x
      if (!mask[at]) continue

      const left = x > 0 ? labels[at - 1] : 0
      const above = y > 0 ? labels[at - width] : 0
      const aboveLeft = x > 0 && y > 0 ? labels[at - width - 1] : 0
      const aboveRight = x < width - 1 && y > 0 ? labels[at - width + 1] : 0

      let best = 0
      for (const neighbour of [left, above, aboveLeft, aboveRight]) {
        if (neighbour === 0) continue
        if (best === 0) best = neighbour
        else join(best, neighbour)
      }

      if (best === 0) {
        labels[at] = next
        parent[next] = next
        next += 1
      } else {
        labels[at] = best
      }
    }
  }

  // Count and box each region.
  const areas = new Map<number, number>()
  const boxes = new Map<number, { left: number; top: number; right: number; bottom: number }>()

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const at = y * width + x
      if (!labels[at]) continue
      const root = find(labels[at])
      labels[at] = root
      areas.set(root, (areas.get(root) ?? 0) + 1)
      const box = boxes.get(root)
      if (!box) boxes.set(root, { left: x, top: y, right: x, bottom: y })
      else {
        if (x < box.left) box.left = x
        if (x > box.right) box.right = x
        if (y < box.top) box.top = y
        if (y > box.bottom) box.bottom = y
      }
    }
  }

  const list = [...areas.entries()]
    .map(([label, area]) => {
      const box = boxes.get(label)!
      return { label, area, ...box }
    })
    .sort((a, b) => b.area - a.area)

  return { labels, list }
}

/** The biggest region in a mask. */
export function largestRegion(regions: Regions): (Regions['list'][number] & { label: number }) | null {
  return regions.list[0] ?? null
}

/** The mask of one region. */
export function maskOf(regions: Regions, label: number): Uint8Array {
  const out = new Uint8Array(regions.labels.length)
  for (let i = 0; i < out.length; i += 1) out[i] = regions.labels[i] === label ? 1 : 0
  return out
}

/**
 * The sum of the pixels in a box, at every pixel.
 *
 * The prefix sums make the sum of any box four lookups, which is what
 * makes the edge moving below quick enough to run on a phone.
 */
function prefixSums(mask: Uint8Array, width: number, height: number): Float64Array {
  const sums = new Float64Array((width + 1) * (height + 1))
  for (let y = 0; y < height; y += 1) {
    let row = 0
    for (let x = 0; x < width; x += 1) {
      row += mask[y * width + x]
      sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1] + row
    }
  }
  return sums
}

/**
 * Take the edges in by a pixel or two.
 *
 * A pixel stays if every pixel around it is in the mask.
 */
export function erode(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  if (radius < 1) return mask
  const out = new Uint8Array(mask.length)
  const sums = prefixSums(mask, width, height)

  for (let y = 0; y < height; y += 1) {
    const top = Math.max(0, y - radius)
    const bottom = Math.min(height - 1, y + radius)
    for (let x = 0; x < width; x += 1) {
      const left = Math.max(0, x - radius)
      const right = Math.min(width - 1, x + radius)
      const total =
        sums[(bottom + 1) * (width + 1) + right + 1] -
        sums[top * (width + 1) + right + 1] -
        sums[(bottom + 1) * (width + 1) + left] +
        sums[top * (width + 1) + left]
      const count = (bottom - top + 1) * (right - left + 1)
      out[y * width + x] = total === count ? 1 : 0
    }
  }

  return out
}

/** Push the edges out by a pixel or two. */
export function dilate(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  if (radius < 1) return mask
  const out = new Uint8Array(mask.length)
  const sums = prefixSums(mask, width, height)

  for (let y = 0; y < height; y += 1) {
    const top = Math.max(0, y - radius)
    const bottom = Math.min(height - 1, y + radius)
    for (let x = 0; x < width; x += 1) {
      const left = Math.max(0, x - radius)
      const right = Math.min(width - 1, x + radius)
      const total =
        sums[(bottom + 1) * (width + 1) + right + 1] -
        sums[top * (width + 1) + right + 1] -
        sums[(bottom + 1) * (width + 1) + left] +
        sums[top * (width + 1) + left]
      out[y * width + x] = total > 0 ? 1 : 0
    }
  }

  return out
}

/** Take the specks away and close the holes. */
export function open(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  return dilate(erode(mask, width, height, radius), width, height, radius)
}

/** Close the holes and keep the shape. */
export function close(mask: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  return erode(dilate(mask, width, height, radius), width, height, radius)
}

/** The mask of the pixels inside a quadrilateral. */
export function maskInsideQuad(
  width: number,
  height: number,
  corners: { x: number; y: number }[],
): Uint8Array {
  const out = new Uint8Array(width * height)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pointInQuad(x + 0.5, y + 0.5, corners)) out[y * width + x] = 1
    }
  }
  return out
}

/** Whether a point is inside a quadrilateral, the corners in order. */
export function pointInQuad(
  x: number,
  y: number,
  corners: { x: number; y: number }[],
): boolean {
  let inside = false
  for (let i = 0, j = corners.length - 1; i < corners.length; j = i, i += 1) {
    const a = corners[i]
    const b = corners[j]
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside
    }
  }
  return inside
}
