import { useCallback, useEffect, useState } from 'react'

export const DEFAULT_FILTERS = {
  status: 'all',
  q: '',
  sortBy: 'id',
  sortDir: 'asc',
}

const VALID_STATUSES = new Set([
  'all',
  'moving',
  'idle',
  'offline',
  'maintenance',
])
const VALID_SORT_FIELDS = new Set([
  'id',
  'plate',
  'driverName',
  'zone',
  'status',
  'speed',
  'lastUpdate',
])
const VALID_SORT_DIRS = new Set(['asc', 'desc'])

export function readFiltersFromUrl(search = window.location.search) {
  const params = new URLSearchParams(search)
  const rawStatus = params.get('status') || DEFAULT_FILTERS.status
  const rawQuery = params.get('q') || DEFAULT_FILTERS.q
  const rawSortBy = params.get('sortBy') || DEFAULT_FILTERS.sortBy
  const rawSortDir = params.get('sortDir') || DEFAULT_FILTERS.sortDir

  return {
    status: VALID_STATUSES.has(rawStatus) ? rawStatus : DEFAULT_FILTERS.status,
    q: rawQuery,
    sortBy: VALID_SORT_FIELDS.has(rawSortBy)
      ? rawSortBy
      : DEFAULT_FILTERS.sortBy,
    sortDir: VALID_SORT_DIRS.has(rawSortDir)
      ? rawSortDir
      : DEFAULT_FILTERS.sortDir,
  }
}

function writeFiltersToUrl(filters) {
  const params = new URLSearchParams()

  if (filters.status && filters.status !== DEFAULT_FILTERS.status) {
    params.set('status', filters.status)
  }
  if (filters.q && filters.q.trim() !== '') {
    params.set('q', filters.q)
  }
  if (filters.sortBy && filters.sortBy !== DEFAULT_FILTERS.sortBy) {
    params.set('sortBy', filters.sortBy)
  }
  if (filters.sortDir && filters.sortDir !== DEFAULT_FILTERS.sortDir) {
    params.set('sortDir', filters.sortDir)
  }

  const queryString = params.toString()
  const nextUrl = queryString
    ? `${window.location.pathname}?${queryString}${window.location.hash}`
    : `${window.location.pathname}${window.location.hash}`

  window.history.replaceState(null, '', nextUrl)
}

export default function useUrlFilters() {
  // Initialize synchronously from the URL so reloads and shared links restore immediately
  const [filters, setFilters] = useState(() => readFiltersFromUrl())

  useEffect(() => {
    writeFiltersToUrl(filters)
  }, [filters])

  useEffect(() => {
    const handlePopState = () => {
      setFilters(readFiltersFromUrl())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }))
  }, [])

  const toggleSortDir = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      sortDir: prev.sortDir === 'asc' ? 'desc' : 'asc',
    }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  return {
    filters,
    updateFilter,
    toggleSortDir,
    resetFilters,
  }
}