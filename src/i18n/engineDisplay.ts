import { round, type Category, type PackId, type SizeChart } from '@/engine'
import type { LengthUnit } from '@/lib/preferences'
import type { MessageKey } from './en'

export type Translator = (key: MessageKey, vars?: Record<string, string | number>) => string

export function categoryLabel(category: Category, t: Translator): string {
  switch (category) {
    case 'men':
      return t('categoryMen')
    case 'women':
      return t('categoryWomen')
    case 'kids':
      return t('categoryKids')
    case 'unisex':
      return t('categoryUnisex')
  }
}

export function packName(packId: PackId, t: Translator): string {
  switch (packId) {
    case 'athletic':
      return t('packAthletic')
    case 'lifestyle':
      return t('packLifestyle')
    case 'kids':
      return t('packKids')
    case 'work':
      return t('packWork')
    case 'comfort':
      return t('packComfort')
    case 'outdoor':
      return t('packOutdoor')
  }
}

const CHART_LABEL_KEYS: Record<string, MessageKey> = {
  'Standard - men': 'chartLabelStdMen',
  'Standard - women': 'chartLabelStdWomen',
  'Standard - children (Brannock)': 'chartLabelStdKidsBrannock',
  'Standard - children (retail sizes, 1Y to 13Y)': 'chartLabelStdKidsRetailY',
  'Standard - children (retail sizes, 1 to 6)': 'chartLabelStdKidsRetailNum',
  'Standard - unisex': 'chartLabelStdUnisex',
  'The market table - men': 'chartLabelMarketMen',
  'The market table - women': 'chartLabelMarketWomen',
  'The market table - children': 'chartLabelMarketKids',
  'The market table - unisex': 'chartLabelMarketUnisex',
}

const CHART_SUFFIX_KEYS: Record<string, MessageKey> = {
  men: 'categoryMen',
  women: 'categoryWomen',
  children: 'categoryKids',
  unisex: 'categoryUnisex',
  'babies and toddlers': 'chartSuffixBabiesToddlers',
  'little children': 'chartSuffixLittleChildren',
  youth: 'chartSuffixYouth',
}

export function chartLabel(chart: Pick<SizeChart, 'label'>, t: Translator): string {
  const key = CHART_LABEL_KEYS[chart.label]
  if (key) return t(key)
  const sep = chart.label.lastIndexOf(' - ')
  if (sep > 0) {
    const brandPart = chart.label.slice(0, sep)
    const suffixPart = chart.label.slice(sep + 3).toLowerCase()
    const suffixKey = CHART_SUFFIX_KEYS[suffixPart]
    if (suffixKey) {
      return `${brandPart} - ${t(suffixKey)}`
    }
  }
  return chart.label
}

export function chartBrandLabel(brand: string, t: Translator): string {
  if (brand === 'Standard') return t('chartBrandStandard')
  if (brand === 'The market table') return t('chartBrandMarket')
  return brand
}

export function formatLengthLocalized(
  mm: number,
  unit: LengthUnit,
  t: Translator,
): { primary: string; secondary: string } {
  const cm = `${round(mm / 10, 1)} ${t('unitCmShort')}`
  const inches = `${round(mm / 25.4, 2)} ${t('unitInShort')}`
  return unit === 'in' ? { primary: inches, secondary: cm } : { primary: cm, secondary: inches }
}

export function formatLengthRangeLocalized(
  minMm: number,
  maxMm: number,
  unit: LengthUnit,
  t: Translator,
): { primary: string; secondary: string } {
  const cm = t('lengthRangePattern', {
    min: round(minMm / 10, 1),
    max: round(maxMm / 10, 1),
    unit: t('unitCmShort'),
  })
  const inches = t('lengthRangePattern', {
    min: round(minMm / 25.4, 2),
    max: round(maxMm / 25.4, 2),
    unit: t('unitInShort'),
  })
  return unit === 'in' ? { primary: inches, secondary: cm } : { primary: cm, secondary: inches }
}

export function translateNote(note: string, t: Translator): string {
  let m = note.match(/^This chart has no ([A-Z]+) (.+)\. The nearest is (.+)\.$/)
  if (m) {
    return t('noteNoSizeWithNearest', { system: m[1], label: m[2], nearest: m[3] })
  }
  m = note.match(/^This chart has no ([A-Z]+) (.+)\.$/)
  if (m) {
    return t('noteNoSize', { system: m[1], label: m[2] })
  }
  if (
    note ===
    'The standard chart uses whole and half European sizes. Brands that use thirds, such as 42 2/3, are in the brand charts.'
  ) {
    return t('noteEuThirds')
  }
  m = note.match(/^This chart also has (.+), which is a different size\.$/)
  if (m) {
    return t('noteAlsoHas', { alternatives: m[1] })
  }
  m = note.match(
    /^This size covers a longer range of foot than the ([A-Z]+) scale does, so it is (.+) at one end and (.+) at the other\.$/,
  )
  if (m) {
    return t('noteLongerRange', { other: m[1], start: m[2], end: m[3] })
  }
  if (
    note ===
    'Your foot is at the top of this size, so the next size up gives more room. That is the usual advice for a longer foot or a growing one.'
  ) {
    return t('noteTopOfSize')
  }
  if (
    note ===
    'Children grow. A size with a little room in it lasts longer than one that fits exactly today.'
  ) {
    return t('noteKidsGrow')
  }
  m = note.match(/^This chart does not cover a foot of (.+) (centimetres|inches)\.$/)
  if (m) {
    return t('noteDoesNotCover', {
      label: m[1],
      unit: m[2] === 'inches' ? t('noteUnitInLong') : t('noteUnitCmLong'),
    })
  }
  m = note.match(/^This chart starts at (.+) cm, which is smaller than this foot\.$/)
  if (m) {
    return t('noteStartsAt', { cm: m[1] })
  }
  m = note.match(/^This chart stops at (.+) cm, which is smaller than this foot\.$/)
  if (m) {
    return t('noteStopsAt', { cm: m[1] })
  }
  return note
}

const REASON_KEYS: Record<string, MessageKey> = {
  'The reference and the foot were both found cleanly.': 'reasonClean',
  'The reference was not found cleanly, so the scale may be a little out.': 'reasonRefFair',
  'The reference was not found well, so the scale cannot be trusted.': 'reasonRefPoor',
  'The shape that was found does not look much like a foot.': 'reasonNotFootShape',
  'The foot is small in the picture, so the marks are coarse.': 'reasonFootSmall',
  'The light is flat, so the foot does not stand out from the paper.': 'reasonFlatLight',
  'The length that came out is not a length of foot, so the picture is wrong.': 'reasonBadLength',
  'The picture is not clear enough to be sure.': 'reasonNotClear',
}

export function translateMeasureReason(reason: string, t: Translator): string {
  const key = REASON_KEYS[reason]
  return key ? t(key) : reason
}

const EXACT_ERROR_KEYS: Record<string, MessageKey> = {
  'That file is not valid JSON.': 'errInvalidJson',
  'Backup file format is not recognized.': 'errUnrecognizedBackup',
  'This file is not a Footprint backup.': 'errNotFootprintBackup',
  'Google sign-in was cancelled.': 'errGoogleCancelled',
  'No Google account is available on this device.': 'errNoGoogleCred',
  'Please enter a valid email address.': 'errAuthInvalidEmail',
  'That email address and password do not match our records.': 'errAuthWrongCreds',
  'An account with that email address already exists. Try signing in instead.': 'errAuthEmailInUse',
  'Please choose a password with at least 6 characters.': 'errAuthWeakPassword',
  'Too many attempts right now. Please wait a moment and try again.': 'errAuthTooManyRequests',
  'For your security, please verify your sign-in before deleting your account.':
    'errAuthRecentLogin',
  'The sign-in window was closed before finishing.': 'errAuthPopupClosed',
  'Pop-ups are blocked by your browser. Allow pop-ups for this site and try again.':
    'errAuthPopupBlocked',
  'Email sign-in is not enabled for this build yet.': 'errAuthOpNotAllowed',
  'You appear to be offline. Check your connection and try again.': 'errAuthNetworkFailed',
}

export function translateErrorMessage(msg: string, t: Translator): string {
  const key = EXACT_ERROR_KEYS[msg]
  return key ? t(key) : msg
}
