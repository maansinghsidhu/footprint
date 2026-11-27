/**
 * Units.
 *
 * Inside the engine everything is a length of foot in millimetres. Nothing
 * else is allowed in, because a size chart that mixes millimetres and
 * inches is a chart that is wrong somewhere.
 */

/** Millimetres in an inch. Exact, because the inch is exact. */
export const MM_PER_INCH = 25.4

/** Millimetres in a centimetre. */
export const MM_PER_CM = 10

export function mmToCm(mm: number): number {
  return mm / MM_PER_CM
}

export function cmToMm(cm: number): number {
  return cm * MM_PER_CM
}

export function mmToIn(mm: number): number {
  return mm / MM_PER_INCH
}

export function inToMm(inches: number): number {
  return inches * MM_PER_INCH
}

/**
 * Round to the nearest tenth, without the floating point noise.
 *
 * 27.0 comes back as 27, not 27.000000000000004, which is what happens when
 * you divide by ten and do not tidy up afterwards.
 */
export function round(value: number, places: number): number {
  const factor = 10 ** places
  return Math.round((value + Number.EPSILON * Math.sign(value)) * factor) / factor
}

/**
 * A length in millimetres, written the way a chart writes it.
 *
 * Centimetres and millimetres have one decimal place, because a foot length
 * of 270 millimetres and one of 270.4 are different feet.
 */
export function formatMm(mm: number): string {
  return `${round(mmToCm(mm), 1)} cm`
}

/** A length in inches, to two places, which is the size of a shoe label. */
export function formatIn(mm: number): string {
  return `${round(mmToIn(mm), 2)} in`
}

/**
 * A size number, written the way a chart writes it.
 *
 * 42 is 42, not 42.0. 42.5 is 42.5. A third, which brands use for the
 * European scale, is written as 42 2/3 rather than 42.67.
 */
export function formatSize(value: number): string {
  if (!Number.isFinite(value)) return ''
  const whole = Math.floor(value)
  const part = round(value - whole, 6)
  if (part === 0) return String(whole)
  if (part === 0.5) return `${whole}.5`
  // A third, or a two thirds, the way the European scale writes them.
  const thirds = round(part * 3, 6)
  if (thirds === 1) return `${whole} 1/3`
  if (thirds === 2) return `${whole} 2/3`
  if (part === 0.25) return `${whole}.25`
  if (part === 0.75) return `${whole}.75`
  return String(round(value, 2))
}
