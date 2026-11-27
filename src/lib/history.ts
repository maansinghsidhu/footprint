/**
 * The measurements that have been taken.
 *
 * They are kept on the phone, in the browser's own storage, because they
 * are about a person's feet and there is no reason for them to go anywhere.
 * Nothing is sent unless there is an account, and even then only when the
 * person asks for it.
 */

const KEY = 'footprint.measurements.v1'

/** One measurement, and when it was taken. */
export interface HistoryEntry {
  /** A number of its own, so the list can be put in order. */
  id: string
  /** The length of the foot, in millimetres. */
  lengthMm: number
  /** The width of the foot, in millimetres, if it was measured. */
  widthMm: number | null
  /** Which foot it was. */
  foot: 'left' | 'right' | 'unknown'
  /** When it was taken, as a number of milliseconds. */
  at: number
  /** How sure the measurement was. */
  confidence: 'high' | 'medium' | 'low'
}

/** How many measurements are kept. */
const LIMIT = 20

/** Read the measurements. */
export function readHistory(): HistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is HistoryEntry =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as HistoryEntry).lengthMm === 'number',
    )
  } catch {
    // Storage that is full, or turned off, is not a reason to stop working.
    return []
  }
}

/** Keep a measurement. */
export function addToHistory(entry: Omit<HistoryEntry, 'id' | 'at'>): HistoryEntry[] {
  const saved: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.round(Math.random() * 1000)}`,
    at: Date.now(),
  }
  const list = [saved, ...readHistory()].slice(0, LIMIT)
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list))
  } catch {
    // Nothing to do. The measurement is still on the screen.
  }
  return list
}

/** Forget the measurements. */
export function clearHistory(): void {
  try {
    window.localStorage.removeItem(KEY)
  } catch {
    // As above.
  }
}
