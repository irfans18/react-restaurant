import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

type SortOption = 'recommended' | 'rating' | 'price_low' | 'price_high'
type MenuType = 'all' | 'food' | 'drink'

type FilterState = {
  search: string
  rating: number | null
  priceRange: [number, number]
  sort: SortOption
  menuType: MenuType
}

type FilterContextValue = FilterState & {
  updateFilter: <Key extends keyof FilterState>(key: Key, value: FilterState[Key]) => void
  resetFilters: () => void
}

const defaultState: FilterState = {
  search: '',
  rating: null,
  priceRange: [0, 200000],
  sort: 'recommended',
  menuType: 'all',
}

const FilterContext = createContext<FilterContextValue | undefined>(undefined)

export const FilterProvider = ({ children }: { children: ReactNode }) => {
  const [filters, setFilters] = useState<FilterState>(defaultState)

  const updateFilter = useCallback(<Key extends keyof FilterState>(key: Key, value: FilterState[Key]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }, [])

  const resetFilters = useCallback(() => setFilters(defaultState), [])

  const value = useMemo(
    () => ({ ...filters, updateFilter, resetFilters }),
    [filters, resetFilters, updateFilter],
  )

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
}

export const useFilters = () => {
  const context = useContext(FilterContext)
  if (!context) {
    throw new Error('useFilters must be used inside FilterProvider')
  }
  return context
}
