/**
 * The standards.
 *
 * Every number the standard charts hold comes from a rule in this file, and
 * the rules come from the published standards:
 *
 * - The European scale (ISO 9235) is the length of the last in Paris points.
 *   A size is 1.5 times the foot length in centimetres, plus two.
 * - The British and American scales are the Brannock scales. A size is a
 *   third of an inch of foot length, and the sizes differ only by where
 *   they start: United Kingdom at 23 thirds, United States men at 22,
 *   United States women at 21, children at 10 for Britain and 9.75 for
 *   the Brannock children's scale.
 * - Japan uses the Mondopoint standard, which is the length of the foot in
 *   millimetres, written in centimetres to a half.
 * - Brazil uses the European scale less two.
 *
 * The rules are checked against the tables in the "Shoe size" article of
 * Wikipedia, which follow the same standards, and the check is a test.
 */
import { MM_PER_INCH, formatSize, round } from './units'
import type { Category, System } from './types'

/** Millimetres between one European size and the next. */
export const EU_STEP_MM = 20 / 3

/** Millimetres between one Anglo size and the next: a third of an inch. */
export const ANGLO_STEP_MM = MM_PER_INCH / 3

/**
 * A ladder of sizes.
 *
 * The ladder knows two things: what size a foot of a given length is, and
 * where a size starts. Everything else is worked out from those.
 */
export interface Ladder {
  /** The system this ladder is for. */
  system: System
  /** The size that fits a foot of this length, or null when there is none. */
  sizeAt(mm: number): number | null
  /** The length at which a size starts, or null when there is no such size. */
  boundary(size: number): number | null
  /** The smallest size on the ladder. */
  min: number
  /** The largest size on the ladder. */
  max: number
  /** The distance between two sizes on the ladder. */
  step: number
  /** How a size is written, when it is not just a number. */
  label?: (size: number) => string
}

/**
 * A system on a chart, and the ladder that takes over when the first one
 * runs out.
 *
 * The children's charts need this: a child of 24 cm wears a 6 on the shops'
 * scale and a 5.5 in Britain, and the British children's ladder stops at
 * 13.5, so the adult one takes over above that.
 */
export interface LadderSlot {
  primary: Ladder
  fallback?: Ladder
}

/** A tiny bit of slack, so a length that is exactly on a boundary is not pushed past it. */
const EPS = 1e-9

/**
 * The European ladder.
 *
 * EU 33.5 starts at 210 mm of foot and EU 34 at 213.33 mm, which is the
 * rule "one and a half times the centimetres, plus two".
 */
export const euLadder: Ladder = {
  system: 'eu',
  sizeAt(mm) {
    if (mm < 80 || mm > 340) return null
    // Half sizes are a third of a centimetre apart, so count in halves.
    const halves = Math.floor((mm / EU_STEP_MM) * 2 + EPS)
    return halves / 2 + 2
  },
  boundary(size) {
    if (size < 14 || size > 53) return null
    return (size - 2) * EU_STEP_MM
  },
  min: 14,
  max: 53,
  step: 0.5,
}

/**
 * An Anglo ladder: a third of an inch per size, starting at an offset.
 *
 * The offset is the length of foot at which size zero starts, and it is not
 * always a whole number of thirds: the Brannock children's scale starts at
 * nine and three quarters of them, which is 82.55 mm.
 *
 * The sizes are counted in half steps, because a British and an American
 * size both go up in halves. Counting in halves is what keeps a length of
 * foot that is exactly on a boundary on the right side of it.
 */
function angloLadder(
  system: System,
  offsetMm: number,
  min: number,
  max: number,
  step: number,
  label?: (size: number) => string,
): Ladder {
  const half = ANGLO_STEP_MM / 2
  return {
    system,
    sizeAt(mm) {
      const halves = (mm - offsetMm) / half
      const lower = Math.floor(halves)
      const fraction = halves - lower
      let index = lower
      if (fraction > 1 - 1e-6) index = lower + 1
      else if (fraction < 1e-6) index = lower
      const size = round(index / 2, 6)
      if (size < min || size > max) return null
      return size
    },
    boundary(size) {
      if (size < min || size > max) return null
      return offsetMm + size * ANGLO_STEP_MM
    },
    min,
    max,
    step,
    ...(label ? { label } : {}),
  }
}

/**
 * The British ladder for adults.
 *
 * UK 8 starts at 262.47 mm of foot, and UK 13 at 304.8 mm.
 */
export const ukAdultLadder = angloLadder('uk', 23 * ANGLO_STEP_MM, 0, 15, 0.5)

/**
 * The British ladder for children.
 *
 * UK 0 starts at 84.67 mm and UK 13 at 194.73 mm. The children's ladder
 * and the adult one meet at 194.73 mm, where the children's 13 and the
 * adult 0 are the same length of foot.
 */
export const ukKidsLadder = angloLadder('uk', 10 * ANGLO_STEP_MM, 0, 13.5, 0.5)

/** The American ladder for men. US 9 starts at 262.47 mm of foot. */
export const usMenLadder = angloLadder('us', 22 * ANGLO_STEP_MM, 1, 16, 0.5)

/** The American ladder for women. US 9 starts at 254 mm of foot. */
export const usWomenLadder = angloLadder('us', 21 * ANGLO_STEP_MM, 3, 15, 0.5)

/**
 * The Brannock children's ladder.
 *
 * This is the scale the measuring device uses: size 0 fits a foot of
 * 82.55 mm, and each size is a third of an inch longer.
 */
export const usKidsBrannockLadder = angloLadder('us', 9.75 * ANGLO_STEP_MM, 0, 13.5, 0.5)

/**
 * The American children's ladder as the shops write it, first run.
 *
 * The shops sell 1Y to 13Y, and 1Y starts at 88.9 mm of foot. 13Y covers
 * the run up to 199 mm, where the second run takes over.
 */
export const usKidsRetailYLadder = angloLadder(
  'us',
  9.5 * ANGLO_STEP_MM,
  1,
  13,
  0.5,
  (size) => `${formatSize(size)}Y`,
)

/**
 * The American children's ladder as the shops write it, second run.
 *
 * After 13Y the shops start again at 1 and go up to 6, for the children whose
 * feet are nearly grown. The run starts where 13Y ends, at 195 mm, and the
 * length the shops print for a 1 is the middle of the range it fits.
 */
export const usKidsRetailSmallLadder = angloLadder('us', 22 * ANGLO_STEP_MM, 1, 6, 0.5)

/**
 * The Japanese ladder: the length of the foot in centimetres, to a half.
 *
 * Japan uses the Mondopoint standard, which measures the foot in
 * millimetres, and the shops write it in centimetres.
 */
export const jpLadder: Ladder = {
  system: 'jp',
  sizeAt(mm) {
    if (mm < 80 || mm > 320) return null
    return Math.floor(mm / 5 + EPS) / 2
  },
  boundary(size) {
    if (size < 8 || size > 32) return null
    return size * 10
  },
  min: 8,
  max: 32,
  step: 0.5,
}

/** The foot length in centimetres, written the way a chart writes it. */
export function cmLabel(mm: number): string {
  return (round(mm / 10, 1)).toFixed(1)
}

/** The foot length in inches, written the way a chart writes it. */
export function inchLabel(mm: number): string {
  return (round(mm / MM_PER_INCH, 2)).toFixed(2)
}

/**
 * The Brazilian size: the European size less two.
 *
 * Brazil uses the European method but takes two off the result, which puts
 * it on the foot rather than on the last.
 */
export function brLabel(mm: number): string | null {
  const eu = euLadder.sizeAt(mm)
  if (eu === null) return null
  return formatSize(round(eu - 2, 6))
}

/** The label for a size on a ladder, written the way charts write them. */
export function ladderLabel(ladder: Ladder, size: number): string {
  if (ladder.label) return ladder.label(size)
  if (ladder.system === 'jp') return size.toFixed(1)
  return formatSize(size)
}

/**
 * The standard charts.
 *
 * Each one has a scale of its own, which is the scale it is published in,
 * and the other scales beside it. The rows of the chart are the sizes of
 * its own scale, and every other system is read off them.
 */
export interface ChartSpec {
  id: string
  label: string
  brand: string
  category: Category
  kind: 'standard' | 'brand'
  source: string
  verifiedAt: string
  /** The scale the chart is published in. Its sizes are the rows. */
  primary: Ladder
  /** The shortest and longest foot the chart covers. */
  span: { minMm: number; maxMm: number }
  /** The ladders that decide what a row is called in each system. */
  ladders: LadderSlot[]
  /** The systems that are read off the foot length rather than stepped. */
  derived: System[]
  /** True when the chart was made up rather than published. */
  estimated?: boolean
}

/** Where the rules come from, and when they were last checked. */
export const STANDARD_SOURCE =
  'ISO 9235, ISO 2816 and the Brannock scales, as tabulated in Wikipedia, "Shoe size"'

export const STANDARD_VERIFIED_AT = '2026-11-27'

/** The American chart for men. */
export const MEN_SPEC: ChartSpec = {
  id: 'standard-men',
  label: 'Standard - men',
  brand: 'Standard',
  category: 'men',
  kind: 'standard',
  source: STANDARD_SOURCE,
  verifiedAt: STANDARD_VERIFIED_AT,
  primary: usMenLadder,
  span: { minMm: usMenLadder.boundary(1)!, maxMm: usMenLadder.boundary(16)! },
  ladders: [
    { primary: euLadder },
    { primary: ukAdultLadder },
    { primary: usMenLadder },
  ],
  derived: ['cm', 'in', 'br', 'jp'],
}

/** The American chart for women. */
export const WOMEN_SPEC: ChartSpec = {
  id: 'standard-women',
  label: 'Standard - women',
  brand: 'Standard',
  category: 'women',
  kind: 'standard',
  source: STANDARD_SOURCE,
  verifiedAt: STANDARD_VERIFIED_AT,
  primary: usWomenLadder,
  span: { minMm: usWomenLadder.boundary(3)!, maxMm: usWomenLadder.boundary(15)! },
  ladders: [
    { primary: euLadder },
    { primary: ukAdultLadder },
    { primary: usWomenLadder },
  ],
  derived: ['cm', 'in', 'br', 'jp'],
}

/**
 * The chart for children, on the Brannock scale.
 *
 * This is the scale a Brannock device measures, so a foot measured by this
 * app lines up with the number a shop would read off the device.
 */
export const KIDS_SPEC: ChartSpec = {
  id: 'standard-kids',
  label: 'Standard - children (Brannock)',
  brand: 'Standard',
  category: 'kids',
  kind: 'standard',
  source: STANDARD_SOURCE,
  verifiedAt: STANDARD_VERIFIED_AT,
  primary: usKidsBrannockLadder,
  span: {
    minMm: ukKidsLadder.boundary(0)!,
    maxMm: usKidsBrannockLadder.boundary(13.5)!,
  },
  ladders: [
    { primary: euLadder },
    { primary: ukKidsLadder },
    { primary: usKidsBrannockLadder },
  ],
  derived: ['cm', 'in', 'br', 'jp'],
}

/**
 * The chart for children, on the scale the shops write.
 *
 * The shops sell 1Y to 13Y for the younger children.
 */
export const KIDS_RETAIL_SPEC: ChartSpec = {
  id: 'standard-kids-retail',
  label: 'Standard - children (retail sizes, 1Y to 13Y)',
  brand: 'Standard',
  category: 'kids',
  kind: 'standard',
  source: `${STANDARD_SOURCE}, and the retail children's sizes 1Y to 13Y`,
  verifiedAt: STANDARD_VERIFIED_AT,
  primary: usKidsRetailYLadder,
  span: {
    minMm: usKidsRetailYLadder.boundary(1)!,
    maxMm: usKidsRetailYLadder.boundary(13)! + ANGLO_STEP_MM,
  },
  ladders: [
    { primary: euLadder },
    { primary: ukKidsLadder },
    { primary: usKidsRetailYLadder },
  ],
  derived: ['cm', 'in', 'br', 'jp'],
}

/**
 * The chart for the older children, on the scale the shops write.
 *
 * After 13Y the shops start again at 1 and go up to 6, for the children
 * whose feet are nearly grown. It is a chart of its own, because the
 * numbering starts again and a size here is not smaller than a 13Y.
 */
export const KIDS_RETAIL_OLDER_SPEC: ChartSpec = {
  id: 'standard-kids-older',
  label: 'Standard - children (retail sizes, 1 to 6)',
  brand: 'Standard',
  category: 'kids',
  kind: 'standard',
  source: `${STANDARD_SOURCE}, and the retail children's sizes 1 to 6`,
  verifiedAt: STANDARD_VERIFIED_AT,
  primary: usKidsRetailSmallLadder,
  span: {
    minMm: usKidsRetailSmallLadder.boundary(1)!,
    maxMm: usKidsRetailSmallLadder.boundary(6)! + ANGLO_STEP_MM,
  },
  ladders: [
    { primary: euLadder },
    { primary: ukAdultLadder },
    { primary: usKidsRetailSmallLadder },
  ],
  derived: ['cm', 'in', 'br', 'jp'],
}

/**
 * The chart for anyone.
 *
 * The European and British scales are the same for everybody, and the
 * American one is the men's, which is what an unisex shoe is cut to.
 */
export const UNISEX_SPEC: ChartSpec = {
  id: 'standard-unisex',
  label: 'Standard - unisex',
  brand: 'Standard',
  category: 'unisex',
  kind: 'standard',
  source: STANDARD_SOURCE,
  verifiedAt: STANDARD_VERIFIED_AT,
  primary: usMenLadder,
  span: { minMm: usMenLadder.boundary(1)!, maxMm: usMenLadder.boundary(16)! },
  ladders: [
    { primary: euLadder },
    { primary: ukAdultLadder },
    { primary: usMenLadder },
  ],
  derived: ['cm', 'in', 'br', 'jp'],
}

/** Every standard chart, in the order they are offered. */
export const STANDARD_SPECS: ChartSpec[] = [
  MEN_SPEC,
  WOMEN_SPEC,
  KIDS_SPEC,
  KIDS_RETAIL_SPEC,
  KIDS_RETAIL_OLDER_SPEC,
  UNISEX_SPEC,
]
