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
import { buildUserChart, type UserChart } from '@/lib/userCharts'
import { useUserCharts } from '@/lib/useUserCharts'
import { readPreferences } from '@/lib/preferences'

interface ConvertState {
  category: Category
  setCategory: (category: Category) => void
  chart: SizeChart
  setChartId: (id: string) => void
  selectChart: (category: Category, id: string) => void
  charts: SizeChart[]
  userCharts: UserChart[]
  addUserChart: (chart: UserChart) => void
  removeUserChart: (id: string) => void
  refreshUserCharts: () => void
  mode: 'size' | 'foot'
  setMode: (mode: 'size' | 'foot') => void
  system: System
  setSystem: (system: System) => void
  sizeLabel: string
  setSizeLabel: (label: string) => void
  footMm: number | null
  setFootMm: (mm: number | null) => void
  conversion: Conversion | null
}

const ConvertContext = createContext<ConvertState | null>(null)

function firstChartFor(category: Category): SizeChart {
  return CHARTS.find((chart) => chart.category === category) ?? CHARTS[0]
}

export function ConvertProvider({ children }: { children: ReactNode }) {
  const [category, setCategoryState] = useState<Category>(() => readPreferences().defaultCategory)
  const [chartId, setChartId] = useState<string>(
    () => firstChartFor(readPreferences().defaultCategory).id,
  )
  const [mode, setMode] = useState<'size' | 'foot'>('size')
  const [system, setSystem] = useState<System>('us')
  const [sizeLabel, setSizeLabel] = useState('9')
  const [footMm, setFootMm] = useState<number | null>(null)
  const {
    charts: userCharts,
    add: addUserChart,
    remove: removeUserChart,
    refreshLocal: refreshUserCharts,
  } = useUserCharts()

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
    setSystem('us')
  }

  const selectChart = (nextCategory: Category, nextChartId: string) => {
    setCategoryState(nextCategory)
    setChartId(nextChartId)
    setSystem('us')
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
    selectChart,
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
    addUserChart,
    removeUserChart,
    refreshUserCharts,
    conversion,
  }

  return <ConvertContext.Provider value={value}>{children}</ConvertContext.Provider>
}

export function useConvert(): ConvertState {
  const state = useContext(ConvertContext)
  if (!state) throw new Error('useConvert has to be used inside a ConvertProvider.')
  return state
}
