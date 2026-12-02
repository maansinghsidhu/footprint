import { useCallback, useRef, useState } from 'react'
import type { Route } from '@/lib/router'
import { useConvert } from '@/state/ConvertContext'
import { useEntitlements } from '@/state/EntitlementContext'
import { formatLength, readPreferences } from '@/lib/preferences'
import { Card, Badge, Segmented } from '@/components/ui'
import { PhotoOverlay } from '@/components/PhotoOverlay'
import { readPhoto, type Photo } from '@/lib/photo'
import { addToHistory, clearHistory, readHistory, type HistoryEntry } from '@/lib/history'
import { useProfiles } from '@/lib/useProfiles'
import { withFoot } from '@/lib/profiles'
import { MARKS_REFERENCE_MM } from '@/vision/sheet-marks'
import { CARD_MM, fallbackCardReference, findCard, findSheetMarks } from '@/vision/detect'
import { measureBetween, measureFoot } from '@/vision/measure'
import type { FootMeasurement, Point, Quad, Reference } from '@/vision/types'

/**
 * The measuring screen.
 *
 * Four steps: set the foot up, take the picture, check the marks, and take
 * the answer. The picture never leaves the phone.
 */
export function MeasurePage({ onNavigate }: { onNavigate: (route: Route) => void }) {
  const { setFootMm, setMode, chart } = useConvert()
  const { entitlements } = useEntitlements()
  const { profiles, save } = useProfiles()

  const [photo, setPhoto] = useState<Photo | null>(null)
  const [reference, setReference] = useState<Reference | null>(null)
  const [measurement, setMeasurement] = useState<FootMeasurement | null>(null)
  const [heel, setHeel] = useState<Point | null>(null)
  const [toe, setToe] = useState<Point | null>(null)
  const [quad, setQuad] = useState<Quad | null>(null)
  const [foot, setFoot] = useState<'left' | 'right'>('left')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [person, setPerson] = useState('')
  const [history, setHistory] = useState<HistoryEntry[]>(() => readHistory())
  const cameraRef = useRef<HTMLInputElement>(null)
  const unit = readPreferences().lengthUnit


  /** Find the reference in the picture and measure the foot against it. */
  const measure = useCallback(
    (picture: Photo, found: Reference) => {
      const result = measureFoot(picture.pixels, { reference: found })
      setReference(found)
      setQuad(found.quad)
      if (!result) {
        setMeasurement(null)
        setHeel(null)
        setToe(null)
        setError(
          'The foot could not be found in that picture. Check the marks below, or take the picture again with more light.',
        )
        return
      }
      setMeasurement(result)
      setHeel(result.heel)
      setToe(result.toe)
      setError(null)
    },
    [],
  )

  /** The picture has been taken. */
  const onPhoto = useCallback(
    async (file: File) => {
      setBusy(true)
      setError(null)
      try {
        const picture = await readPhoto(file)
        setPhoto(picture)

        // The bank card first, then the marks on the printed sheet.
        const card = findCard(picture.pixels, { millimetres: CARD_MM })
        if (card) {
          measure(picture, {
            kind: 'card',
            quad: card.quad,
            millimetres: CARD_MM,
            score: card.score,
          })
          return
        }

        const sheet = findSheetMarks(picture.pixels)
        if (sheet) {
          measure(picture, {
            kind: 'sheet',
            quad: sheet.quad,
            millimetres: MARKS_REFERENCE_MM,
            score: sheet.score,
          })
          return
        }

        // Nothing was found, so place a centered card box for manual corner adjustment.
        const fallback = fallbackCardReference(picture.pixels.width, picture.pixels.height)
        measure(picture, fallback)
        setError(
          'The reference could not be found automatically. Drag the four blue corners onto the card, then check the foot marks.',
        )
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'That photograph could not be read.')
      } finally {
        setBusy(false)
      }
    },
    [measure],
  )

  /** The marks have been moved, so the measurement is worked out again. */
  const onMark = useCallback(
    (nextHeel: Point, nextToe: Point) => {
      if (!photo || !reference) return
      const between = measureBetween(photo.pixels, reference, nextHeel, nextToe)
      if (!between) return
      setMeasurement((current) =>
        current
          ? {
              ...current,
              lengthMm: between.lengthMm,
              widthMm: between.widthMm || current.widthMm,
              heel: nextHeel,
              toe: nextToe,
            }
          : current,
      )
    },
    [photo, reference],
  )

  /** The corners of the reference have been moved. */
  const onQuad = useCallback(
    (next: Quad) => {
      setQuad(next)
      if (!photo || !reference) return
      const found: Reference = { ...reference, quad: next }
      measure(photo, found)
    },
    [photo, reference, measure],
  )

  /** Take the measurement and use it. */
  const useIt = () => {
    if (!measurement) return
    addToHistory({
      lengthMm: measurement.lengthMm,
      widthMm: measurement.widthMm || null,
      foot,
      confidence: measurement.confidence,
    })
    setHistory(readHistory())
    setFootMm(measurement.lengthMm)
    setMode('foot')
    onNavigate('convert')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      <div className="space-y-3">
        <Card title="1. Set the foot up">
          <SetupDiagram />
          <ul className="mt-3 space-y-2 text-sm text-ink-300">
            <li className="flex gap-2">
              <span aria-hidden="true" className="text-sole-500">
                &middot;
              </span>
              <span>Put a sheet of paper on a flat floor and stand on it.</span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden="true" className="text-sole-500">
                &middot;
              </span>
              <span>Put a bank card on the paper next to the foot, flat, not touching it.</span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden="true" className="text-sole-500">
                &middot;
              </span>
              <span>
                Wear the socks you would wear with the shoes, and stand with your weight on the
                foot. A foot is longer when you stand on it.
              </span>
            </li>
            <li className="flex gap-2">
              <span aria-hidden="true" className="text-sole-500">
                &middot;
              </span>
              <span>Take the picture straight down, with the whole foot and the whole card in it.</span>
            </li>
          </ul>
          <div className="mt-3">
            <Segmented
              label="Which foot"
              testId="foot"
              value={foot}
              options={[
                { value: 'left', label: 'Left' },
                { value: 'right', label: 'Right' },
              ]}
              onChange={setFoot}
            />
          </div>
          <button
            type="button"
            className="btn btn-ghost mt-3 w-full"
            data-testid="print-sheet"
            onClick={async () => {
              // The sheet is made when it is wanted, so that the code that
              // makes it is not in the app until it is needed.
              const { calibrationSheetDataUrl } = await import('@/lib/sheet')
              const link = document.createElement('a')
              link.href = calibrationSheetDataUrl()
              link.download = 'footprint-calibration-sheet.pdf'
              document.body.appendChild(link)
              link.click()
              link.remove()
            }}
          >
            Print the calibration sheet
          </button>
          <p className="mt-2 text-xs text-ink-500">
            The sheet has a grid and four black marks. The marks are what the camera measures
            against, and the grid is for measuring by hand.
          </p>
        </Card>

        <Card title="2. Take the picture">
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={() => cameraRef.current?.click()}
          >
            {busy ? 'Reading the picture...' : photo ? 'Take another picture' : 'Take or choose a picture'}
          </button>
          <input
            ref={cameraRef}
            id="camera"
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            data-testid="camera"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (file) void onPhoto(file)
              event.target.value = ''
            }}
          />
          <p className="mt-3 text-xs text-ink-500">
            The picture is measured on the phone and is never sent anywhere.
          </p>
        </Card>

        <Card title="By hand instead">
          <label className="label" htmlFor="byhand">
            {unit === 'in'
              ? 'The length of the foot, in inches'
              : 'The length of the foot, in centimetres'}
          </label>
          <input
            id="byhand"
            className="field"
            inputMode="decimal"
            placeholder={unit === 'in' ? '10.6' : '27.0'}
            data-testid="byhand"
            onBlur={(event) => {
              const value = Number(event.target.value.replace(',', '.'))
              if (!Number.isFinite(value) || value <= 0) return
              setFootMm(value * (unit === 'in' ? 25.4 : 10))
              setMode('foot')
              onNavigate('convert')
            }}
          />
        </Card>
      </div>

      <div className="space-y-3">
        {photo ? (
          <>
            <Card
              title="3. Check the marks"
              action={
                measurement ? (
                  <Badge
                    tone={
                      measurement.confidence === 'high'
                        ? 'good'
                        : measurement.confidence === 'medium'
                          ? 'accent'
                          : 'warn'
                    }
                  >
                    {measurement.confidence} confidence
                  </Badge>
                ) : undefined
              }
            >
              <PhotoOverlay
                dataUrl={photo.dataUrl}
                width={photo.width}
                height={photo.height}
                heel={heel}
                toe={toe}
                quad={quad}
                onHeel={(point) => {
                  setHeel(point)
                  if (toe) onMark(point, toe)
                }}
                onToe={(point) => {
                  setToe(point)
                  if (heel) onMark(heel, point)
                }}
                onQuad={onQuad}
              />

              <p className="mt-3 text-sm text-ink-300">
                The red mark is the heel and the green one is the longest toe. Drag them if they are
                in the wrong place. The blue corners are the card, and they can be moved too.
              </p>

              {measurement && (
                <div className="mt-3 grid gap-x-6 sm:grid-cols-2">
                  <Figure
                    label="Length of the foot"
                    value={formatLength(measurement.lengthMm, unit).primary}
                    hint={formatLength(measurement.lengthMm, unit).secondary}
                    testId="measure-length"
                  />
                  <Figure
                    label="Width at the ball"
                    value={
                      measurement.widthMm
                        ? formatLength(measurement.widthMm, unit).primary
                        : '-'
                    }
                  />
                </div>
              )}

              {error && (
                <p className="mt-3 text-sm text-alert-400" data-testid="measure-error">
                  {error}
                </p>
              )}

              <button
                type="button"
                className="btn btn-primary mt-4 w-full"
                data-testid="use-measurement"
                disabled={!measurement}
                onClick={useIt}
              >
                Use this measurement
              </button>

              {measurement && entitlements.profiles && profiles.length > 0 && (
                <div className="mt-3">
                  <label className="label" htmlFor="save-to">
                    Or keep it for somebody
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <select
                      id="save-to"
                      className="field min-w-0 flex-1"
                      data-testid="save-to"
                      value={person}
                      onChange={(event) => setPerson(event.target.value)}
                    >
                      <option value="">Somebody in the household</option>
                      {profiles.map((one) => (
                        <option key={one.id} value={one.id}>
                          {one.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="btn btn-ghost shrink-0"
                      data-testid="save-for-person"
                      disabled={!person}
                      onClick={() => {
                        const profile = profiles.find((one) => one.id === person)
                        if (!profile || !measurement) return
                        void save(
                          withFoot(profile, foot, {
                            lengthMm: measurement.lengthMm,
                            widthMm: measurement.widthMm || null,
                            measuredAt: Date.now(),
                            confidence: measurement.confidence,
                          }),
                        )
                        setPerson('')
                      }}
                    >
                      Keep it
                    </button>
                  </div>
                </div>
              )}
            </Card>

            {measurement && measurement.reasons.length > 0 && (
              <Card title="What the app noticed">
                <ul className="space-y-2 text-sm text-ink-300" data-testid="measure-reasons">
                  {measurement.reasons.map((reason) => (
                    <li key={reason} className="flex gap-2">
                      <span aria-hidden="true" className="text-sole-500">
                        &middot;
                      </span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>
        ) : (
          <Card title="3. Check the marks">
            <p className="text-sm text-ink-400">
              Take a picture and the foot is measured on it. The picture stays on the phone.
            </p>
          </Card>
        )}

        {history.length > 0 && (
          <Card
            title="Measured before"
            action={
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  clearHistory()
                  setHistory([])
                }}
              >
                Forget them
              </button>
            }
          >
            <BothFeet history={history} />
            <ul className="space-y-2 text-sm">
              {history.slice(0, 6).map((entry) => (
                <li key={entry.id} className="flex items-baseline justify-between gap-3">
                  <span className="text-ink-300">
                    {entry.foot === 'unknown' ? 'A foot' : `The ${entry.foot} foot`} ·{' '}
                    {new Date(entry.at).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    className="tnum inline-flex min-h-[44px] items-center font-semibold text-sole-400"
                    onClick={() => {
                      setFootMm(entry.lengthMm)
                      setMode('foot')
                      onNavigate('convert')
                    }}
                  >
                    {formatLength(entry.lengthMm, unit).primary}
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Card title="How accurate is this">
          <p className="text-sm text-ink-300">
            With the card found and the marks checked, the measurement is within about a
            millimetre or two. With the marks left alone it can be three millimetres out, and the
            app says how sure it is.
          </p>
          <p className="mt-2 text-sm text-ink-300">
            The chart it will use: {chart.label}. A tape measure is still the most accurate way
            there is, and the app says so too.
          </p>
        </Card>
      </div>
    </div>
  )
}

/**
 * Both feet, when both have been measured.
 *
 * A shoe is fitted to the longer foot, so that is the one the sizes are
 * worked out from.
 */
function BothFeet({ history }: { history: HistoryEntry[] }) {
  const left = history.find((entry) => entry.foot === 'left')
  const right = history.find((entry) => entry.foot === 'right')
  if (!left || !right) return null

  const unit = readPreferences().lengthUnit
  const longer = left.lengthMm >= right.lengthMm ? left : right
  const shorter = longer === left ? right : left

  return (
    <div className="mb-3 rounded-lg border border-ink-800 bg-ink-850 p-3 text-sm" data-testid="both-feet">
      <p className="text-ink-300">
        The left foot is {formatLength(left.lengthMm, unit).primary} and the right is{' '}
        {formatLength(right.lengthMm, unit).primary}.
      </p>
      <p className="mt-1 text-ink-400">
        A shoe is fitted to the longer foot, so the sizes are worked out from the{' '}
        {formatLength(longer.lengthMm, unit).primary} one.
      </p>
      {Math.abs(longer.lengthMm - shorter.lengthMm) > 2 && (
        <p className="mt-1 text-ink-400">
          The two feet are more than two millimetres apart, which is worth mentioning to whoever
          fits the shoes.
        </p>
      )}
    </div>
  )
}

/** A label and a value, side by side. */
function Figure({
  label,
  value,
  hint,
  testId,
}: {
  label: string
  value: string
  hint?: string
  testId?: string
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-ink-800 py-2">
      <span className="text-sm text-ink-400">{label}</span>
      <span>
        <span className="tnum text-lg font-bold text-ink-100" data-testid={testId}>
          {value}
        </span>
        {hint && <span className="ml-2 text-xs text-ink-500">{hint}</span>}
      </span>
    </div>
  )
}

/** How to set the foot up, drawn rather than described. */
function SetupDiagram() {
  return (
    <svg viewBox="0 0 320 190" className="w-full rounded-lg bg-ink-850" role="img" aria-label="A sheet of paper with a foot on it and a bank card beside it">
      <rect x="24" y="14" width="272" height="162" rx="6" fill="#e8e6e0" />
      <g fill="#cea284">
        <ellipse cx="132" cy="86" rx="26" ry="58" />
        <ellipse cx="112" cy="132" rx="22" ry="28" />
        <circle cx="150" cy="44" r="8" />
        <circle cx="164" cy="52" r="6.5" />
        <circle cx="176" cy="62" r="5" />
      </g>
      <g transform="rotate(-12 236 104)">
        <rect x="204" y="84" width="64" height="40" rx="4" fill="#3a5c9e" />
        <rect x="210" y="90" width="18" height="13" rx="2" fill="#d8c48a" />
        <rect x="212" y="107" width="22" height="4" rx="2" fill="#d8c48a" opacity="0.7" />
      </g>
      <text x="132" y="168" textAnchor="middle" fontSize="10" fontWeight="600" fill="#3d342a">
        the foot, with the heel at the edge
      </text>
      <text x="236" y="140" textAnchor="middle" fontSize="10" fontWeight="600" fill="#3d342a">
        a bank card
      </text>
    </svg>
  )
}
