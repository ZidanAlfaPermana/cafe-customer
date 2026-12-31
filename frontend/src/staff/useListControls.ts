import { useMemo, useState } from 'react'

export interface SortOption<T> {
  label: string
  compare: (a: T, b: T) => number
}

export interface ListControlsResult<T> {
  search: string
  sort: number
  limit: number
  page: number
  total: number
  totalPages: number
  startIndex: number
  endIndex: number
  pageItems: T[]
  sortLabels: string[]
  setPage: (page: number) => void
  setSearch: (value: string) => void
  setSort: (value: number) => void
  setLimit: (value: number) => void
}

export function useListControls<T>(
  items: T[],
  getText: (item: T) => string,
  sorts: SortOption<T>[],
): ListControlsResult<T> {
  const [search, setSearchState] = useState('')
  const [sort, setSortState] = useState(0)
  const [limit, setLimitState] = useState(12)
  const [page, setPageState] = useState(1)

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase()

    const list = keyword
      ? items.filter((item) =>
          getText(item)
            .toLowerCase()
            .includes(keyword),
        )
      : [...items]

    const compare = sorts[sort]?.compare

    if (compare) {
      list.sort(compare)
    }

    return list
  }, [items, getText, search, sort, sorts])

  const safeLimit = Math.min(
    Math.max(limit, 1),
    50,
  )

  const total = filtered.length

  const totalPages = Math.max(
    1,
    Math.ceil(total / safeLimit),
  )

  const currentPage = Math.min(
    page,
    totalPages,
  )

  const startIndex =
    total === 0
      ? 0
      : (currentPage - 1) * safeLimit

  const endIndex = Math.min(
    startIndex + safeLimit,
    total,
  )

  const pageItems = filtered.slice(
    startIndex,
    endIndex,
  )

  return {
    search,
    sort,
    limit: safeLimit,
    page: currentPage,
    total,
    totalPages,
    startIndex,
    endIndex,
    pageItems,
    sortLabels: sorts.map(
      (item) => item.label,
    ),

    setPage: (value) => {
      setPageState(
        Math.max(
          1,
          Math.min(value, totalPages),
        ),
      )
    },

    setSearch: (value) => {
      setSearchState(value)
      setPageState(1)
    },

    setSort: (value) => {
      setSortState(value)
      setPageState(1)
    },

    setLimit: (value) => {
      setLimitState(value)
      setPageState(1)
    },
  }
}