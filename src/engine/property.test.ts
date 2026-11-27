import { describe, expect, it } from 'vitest'
import { convertFootLength, parseSize, STANDARD_CHARTS } from '@/engine'

/**
 * The property sweep.
 *
 * The claim this app rests on is that a bigger foot never gets a smaller
 * size, and that a size never fits two different lengths of foot that are
 * far apart. Both are checked over a thousand random feet, with a seed that
 * is fixed so a failure can be reproduced.
 */

/** A small random number generator, so the sweep is the same every time. */
function makeRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

describe('the properties a chart has to keep', () => {
  it('never gives a bigger foot a smaller size', () => {
    const random = makeRandom(20261127)

    for (const chart of STANDARD_CHARTS) {
      const first = chart.rows[0]
      const last = chart.rows[chart.rows.length - 1]

      for (let i = 0; i < 1000; i += 1) {
        const a = first.minMm + random() * (last.maxMm - first.minMm)
        const b = first.minMm + random() * (last.maxMm - first.minMm)
        const smaller = Math.min(a, b)
        const larger = Math.max(a, b)

        const smallAnswer = convertFootLength(chart, smaller)
        const largeAnswer = convertFootLength(chart, larger)

        for (const system of ['us', 'uk', 'eu'] as const) {
          const smallSize = parseSize(smallAnswer.labels[system] ?? '')
          const largeSize = parseSize(largeAnswer.labels[system] ?? '')
          if (smallSize === null || largeSize === null) continue
          expect(
            largeSize,
            `${chart.id} ${system}: ${smaller.toFixed(1)} mm gave ${smallSize}, ${larger.toFixed(1)} mm gave ${largeSize}`,
          ).toBeGreaterThanOrEqual(smallSize)
        }
      }
    }
  })

  it('never puts a size over a length of foot that is far from its own', () => {
    const random = makeRandom(987654321)

    for (const chart of STANDARD_CHARTS) {
      for (let i = 0; i < 500; i += 1) {
        const mm = chart.rows[0].minMm + random() * 40
        const answer = convertFootLength(chart, mm)
        expect(answer.row.minMm).toBeLessThanOrEqual(mm + 1e-6)
        expect(answer.row.maxMm).toBeGreaterThan(mm - 1e-6)
      }
    }
  })

  it('keeps the American, British and European scales the right distance apart', () => {
    // The three scales are not the same size, and the app has to keep them
    // apart rather than let one drift into another.
    const men = STANDARD_CHARTS.find((chart) => chart.id === 'standard-men')!

    for (let i = 0; i < 400; i += 1) {
      const mm = 200 + (i / 400) * 120
      const answer = convertFootLength(men, mm)

      const uk = parseSize(answer.labels.uk ?? '')
      const us = parseSize(answer.labels.us ?? '')
      const eu = parseSize(answer.labels.eu ?? '')
      if (uk === null || us === null || eu === null) continue

      // British and American sizes are a third of an inch apart, so they
      // never differ by more than a size and a half.
      expect(Math.abs(us - uk)).toBeLessThanOrEqual(1.5)
      // The European scale moves in halves.
      expect((eu * 2) % 1).toBe(0)
    }
  })
})
