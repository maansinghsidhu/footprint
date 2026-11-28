import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import {
  CHARTS,
  convertFootLength,
  convertSize,
  type Category,
  type Conversion,
  type SizeChart,
  type System,
} from '@/engine'
import {
  buildUserChart,
  readUserCharts,
  writeUserCharts,
  type UserChart,
} from '@/lib/userCharts'

/**
 * What the converter is showing.
 *
 * The state lives here rather than in the page, because the measurement in
 * phase two hands a length of foot to the converter, and the two screens
 * have to agree.
 */
interface ConvertState {
  /** Who the sizes are for. */
  category: Category
  setCategory: (category: Category) => void
  /** The chart the sizes come from. */
  chart: SizeChart
  setChartId: (id: string) => void
  /** Every chart: the standard ones, the brands' own, and the ones added. */
  charts: SizeChart[]
  /** The charts a person has added themselves. */
  userCharts: UserChart[]
  /** Put a chart the person added into the list. */
  addUserChart: (chart: UserChart) => void
  /** Take a chart away again. */
  removeUserChart: (id: string) => void
  /** Whether the user is giving a size or a length of foot. */
  mode: 'size' | 'foot'
  setMode: (mode: 'size' | 'foot') => void
  /** The system the size is given in. */
  system: System
  setSystem: (system: System) => void
  /** The size the user gave. */
  sizeLabel: string
  setSizeLabel: (label: string) => void
  /** The length of foot, in millimetres. */
  footMm: number | null
  setFootMm: (mm: number | null) => void
  /** The answer, or null when there is not enough to answer with. */
  conversion: Conversion | null
}

const ConvertContext = createContext<ConvertState | null>(null)

/** The first chart of a category, which is what a change of category picks. */
function firstChartFor(category: Category): SizeChart {
  return CHARTS.find((chart) => chart.category === category) ?? CHARTS[0]
}

export function ConvertProvider({ children }: { children: ReactNode }) {
  const [category, setCategoryState] = useState<Category>('men')
  const [chartId, setChartId] = useState<string>(() => firstChartFor('men').id)
  const [mode, setMode] = useState<'size' | 'foot'>('size')
  const [system, setSystem] = useState<System>('us')
  const [sizeLabel, setSizeLabel] = useState('9')
  const [footMm, setFootMm] = useState<number | null>(null)
  const [userCharts, setUserCharts] = useState<UserChart[]>(() => readUserCharts())

  /** Every chart: the standard ones, the brands' own, and the ones added. */
  const charts = useMemo(() => {
    const added = userCharts.map((one) => {
      const market = CHARTS.find((chart) => chart.id === `market-${one.category}`)
      return buildUserChart(one, market ?? CHARTS[0])
    })
    return [...CHARTS, ...added]
  }, [userCharts])

  const chart = charts.find((one) => one.id === chartId) ?? firstChartFor(category)

  const setCategory = (next: Category) => {
    setCategoryState(next)
    setChartId(firstChartFor(next).id)
    // The American scale is the one everybody knows, but the children's
    // chart has its own.
    setSystem(next === 'kids' ? 'us' : 'us')
  }

  const conversion = useMemo(() => {
    if (mode === 'foot') {
      if (footMm === null || !Number.isFinite(footMm)) return null
      return convertFootLength(chart, footMm)
    }
    if (!sizeLabel.trim()) return null
    return convertSize(chart, system, sizeLabel)
  }, [chart, footMm, mode, sizeLabel, system])

  const value: ConvertState = {
    category,
    setCategory,
    chart,
    setChartId,
    mode,
    setMode,
    system,
    setSystem,
    sizeLabel,
    setSizeLabel,
    footMm,
    setFootMm,
    charts,
    userCharts,
    addUserChart: (one: UserChart) => {
      setUserCharts((current) => {
        const next = [one, ...current]
        writeUserCharts(next)
        return next
      })
    },
    removeUserChart: (id: string) => {
      setUserCharts((current) => {
        const next = current.filter((one) => one.id !== id)
        writeUserCharts(next)
        return next
      })
    },
    conversion,
  }

  return <ConvertContext.Provider value={value}>{children}</ConvertContext.Provider>
}

/** The converter's state. */
export function useConvert(): ConvertState {
  const state = useContext(ConvertContext)
  if (!state) throw new Error('useConvert has to be used inside a ConvertProvider.')
  return state
}
