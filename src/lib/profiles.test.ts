import { describe, expect, it } from 'vitest'
import {
  decidingFoot,
  mergeProfiles,
  newProfile,
  withFoot,
  withSize,
  type Profile,
  type SavedFoot,
} from '@/lib/profiles'

/** A foot, measured. */
function foot(lengthMm: number, measuredAt = 1000): SavedFoot {
  return { lengthMm, widthMm: 96, measuredAt, confidence: 'high' }
}

/** A profile, for the tests. */
function profile(id: string, updatedAt: number, name = 'Somebody'): Profile {
  return {
    id,
    name,
    sizes: [],
    createdAt: 1,
    updatedAt,
  }
}

describe('the people', () => {
  it('merges the device copy with the cloud copy, newest wins', () => {
    const local = [profile('a', 100), profile('b', 100)]
    const cloud = [profile('a', 200), profile('c', 50)]

    const merged = mergeProfiles(local, cloud)
    const ids = merged.map((one) => one.id)

    expect(ids).toContain('a')
    expect(ids).toContain('b')
    expect(ids).toContain('c')
    expect(merged.find((one) => one.id === 'a')?.updatedAt).toBe(200)
  })

  it('keeps what is only on the device', () => {
    const merged = mergeProfiles([profile('only-here', 10)], [])
    expect(merged.map((one) => one.id)).toEqual(['only-here'])
  })

  it('puts the most recently changed first', () => {
    const merged = mergeProfiles([profile('a', 100), profile('b', 300)], [])
    expect(merged[0].id).toBe('b')
  })

  it('works the size out from the longer foot', () => {
    const person = withFoot(
      withFoot(profile('a', 0), 'left', foot(262)),
      'right',
      foot(270),
    )
    expect(decidingFoot(person)?.lengthMm).toBe(270)
  })

  it('works the size out from the only foot there is', () => {
    const person = withFoot(profile('a', 0), 'left', foot(262))
    expect(decidingFoot(person)?.lengthMm).toBe(262)
  })

  it('keeps the other foot when one is measured', () => {
    const person = withFoot(profile('a', 0), 'left', foot(262))
    expect(person.left?.lengthMm).toBe(262)
    expect(person.right).toBeUndefined()
  })

  it('keeps the newer measurement of the same foot', () => {
    const person = withFoot(profile('a', 0), 'left', foot(262, 1000))
    const again = withFoot(person, 'left', foot(264, 2000))
    expect(again.left?.lengthMm).toBe(264)
    expect(again.left?.measuredAt).toBe(2000)
  })

  it('replaces the size for a brand and keeps the others', () => {
    let person = withSize(profile('a', 0), {
      brand: 'Nike',
      system: 'us',
      label: '9',
    })
    person = withSize(person, { brand: 'adidas', system: 'us', label: '8.5' })
    person = withSize(person, { brand: 'Nike', system: 'us', label: '9.5' })

    expect(person.sizes.filter((one) => one.brand === 'Nike')).toHaveLength(1)
    expect(person.sizes.find((one) => one.brand === 'Nike')?.label).toBe('9.5')
    expect(person.sizes.find((one) => one.brand === 'adidas')?.label).toBe('8.5')
  })

  it('keeps the photographs to a number that fits in a document', () => {
    let person = profile('a', 0)
    for (let i = 0; i < 12; i += 1) {
      person = withSize(person, {
        brand: `Brand ${i}`,
        system: 'us',
        label: '9',
        photo: `data:image/jpeg;base64,${i}`,
      })
    }
    const photographs = person.sizes.filter((one) => one.photo !== undefined)
    expect(photographs.length).toBeLessThanOrEqual(6)
  })

  it('makes a profile with a name and a time', () => {
    const person = newProfile('  Marnie  ')
    expect(person.name).toBe('Marnie')
    expect(person.sizes).toEqual([])
    expect(person.updatedAt).toBeGreaterThan(0)
  })
})
