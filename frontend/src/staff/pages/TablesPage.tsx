import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../../api/client'
import ErrorState from "../components/ErrorState.tsx";
import ActionDialog from '../components/ActionDialog'

type SortOption = 'num-asc' | 'num-desc' | 'name-asc' | 'name-desc'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'num-asc', label: 'Nomor terkecil' },
  { value: 'num-desc', label: 'Nomor terbesar' },
  { value: 'name-asc', label: 'Nama A - Z' },
  { value: 'name-desc', label: 'Nama Z - A' },
]

const LIMIT_OPTIONS = [8, 12, 24, 50]

function getTableNumber(name: string) {
  const match = name.match(/\d+/)
  return match ? Number(match[0]) : Number.POSITIVE_INFINITY
}

function getPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 5) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: (number | 'ellipsis')[] = [1]

  if (current > 3) {
    pages.push('ellipsis')
  }

  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (current < total - 2) {
    pages.push('ellipsis')
  }

  pages.push(total)

  return pages
}

function TablesLoadingSkeleton() {
  return (
      <div className="space-y-4" aria-busy="true" aria-label="Memuat data meja">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
          <div className="h-4 w-36 animate-pulse rounded-md bg-stone-200" />
          <div className="mt-2 h-3 w-64 max-w-full animate-pulse rounded-md bg-stone-100" />
          <div className="mt-3 flex gap-2">
            <div className="h-10 flex-1 animate-pulse rounded-xl bg-stone-100" />
            <div className="h-10 w-28 animate-pulse rounded-xl bg-stone-200" />
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="h-10 flex-1 animate-pulse rounded-xl border border-stone-200 bg-white" />
          <div className="h-10 w-full animate-pulse rounded-xl border border-stone-200 bg-white sm:w-44" />
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-stone-500">
          <svg
              className="h-3.5 w-3.5 animate-spin text-[#603a1f]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" className="opacity-25" />
            <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
          </svg>
          <span>Memuat daftar meja...</span>
        </div>

        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
              <li
                  key={i}
                  style={{ animationDelay: `${i * 75}ms` }}
                  className="flex animate-pulse flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs"
              >
                <div className="h-6 w-20 rounded-full bg-[#fbe0c3]/70" />
                <div className="flex h-[138px] w-[138px] items-center justify-center rounded-xl border border-stone-200 bg-stone-50 p-3">
                  <div className="h-full w-full rounded-lg bg-stone-200/80" />
                </div>
                <div className="flex w-full flex-col gap-1.5 pt-1">
                  <div className="h-7 w-full rounded-lg bg-stone-200/70" />
                  <div className="h-7 w-full rounded-lg bg-stone-100" />
                </div>
              </li>
          ))}
        </ul>
      </div>
  )
}

function TableQrCard({
                       table,
                       disabled,
                       onDelete,
                     }: {
  table: { id: string; name: string }
  disabled: boolean
  onDelete: () => void
}) {
  const qrQuery = useQuery({
    queryKey: ['table-qr', table.id],
    queryFn: () => api<{ qrToken: string }>(`/tables/${table.id}/qr`),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })

  const qrToken = qrQuery.data?.qrToken
  const tablePath = qrToken
      ? `/m/${table.id}?k=${encodeURIComponent(qrToken)}`
      : `/m/${table.id}`
  const qrUrl = `${window.location.origin}${tablePath}`

  return (
      <li className="flex flex-col items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-sm">
      <span className="rounded-full bg-[#fbe0c3]/60 px-3 py-1 text-xs font-bold text-[#3b2a20]">
        {table.name}
      </span>

        <div className="flex h-[136px] w-[136px] items-center justify-center rounded-xl border border-stone-200 bg-white p-2">
          {qrQuery.isPending ? (
              <div className="h-full w-full animate-pulse rounded-lg bg-stone-100" />
          ) : qrQuery.isError || !qrToken ? (
              <button
                  type="button"
                  onClick={() => qrQuery.refetch()}
                  className="flex cursor-pointer flex-col items-center gap-1 text-center text-xs font-medium text-red-700 hover:text-red-800"
              >
                <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
                <span>Muat ulang QR</span>
              </button>
          ) : (
              <QRCodeSVG value={qrUrl} size={120} marginSize={1} />
          )}
        </div>

        <div className="flex w-full flex-col gap-1.5 pt-1">
          <a
              href={tablePath}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50"
          >
            <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
              <path d="M15 3h6v6" />
              <path d="M10 14 21 3" />
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            </svg>
            <span>Buka halaman</span>
          </a>

          <button
              type="button"
              disabled={disabled}
              onClick={onDelete}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
            <span>Hapus</span>
          </button>
        </div>
      </li>
  )
}

export default function TablesPage() {
  const query = useQuery({
    queryKey: ['tables'],
    queryFn: () =>
        api<{ id: string; name: string }[]>('/tables?limit=100'),
  })

  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('num-asc')
  const [pageSize, setPageSize] = useState(12)
  const [page, setPage] = useState(1)
  const [sortOpen, setSortOpen] = useState(false)
  const sortRef = useRef<HTMLDivElement>(null)
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    await run(() => api(`/tables/${deleteTarget.id}`, 'DELETE'))
    setDeleting(false)
    setDeleteTarget(null)
  }

  const tables = query.data ?? []

  useEffect(() => {
    if (!sortOpen) return

    function handleClickOutside(event: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setSortOpen(false)
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSortOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [sortOpen])

  const filteredTables = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    const list = keyword
        ? tables.filter((t) => t.name.toLowerCase().includes(keyword))
        : [...tables]

    list.sort((a, b) => {
      if (sortBy === 'num-asc') {
        return getTableNumber(a.name) - getTableNumber(b.name)
      }
      if (sortBy === 'num-desc') {
        return getTableNumber(b.name) - getTableNumber(a.name)
      }
      if (sortBy === 'name-asc') {
        return a.name.localeCompare(b.name, 'id', { numeric: true })
      }
      return b.name.localeCompare(a.name, 'id', { numeric: true })
    })

    return list
  }, [tables, search, sortBy])

  const safeLimit = Math.min(Math.max(pageSize, 1), 50)
  const totalItems = filteredTables.length
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit))
  const currentPage = Math.min(page, totalPages)
  const startIndex = (currentPage - 1) * safeLimit
  const endIndex = Math.min(startIndex + safeLimit, totalItems)
  const paginatedTables = filteredTables.slice(startIndex, endIndex)
  const pageNumbers = getPageNumbers(currentPage, totalPages)

  const activeSortLabel =
      SORT_OPTIONS.find((opt) => opt.value === sortBy)?.label ?? 'Urutkan'

  async function run(task: () => Promise<unknown>) {
    try {
      await task()
      setError('')
      await query.refetch()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal.')
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()

    const n = Number(value)

    if (!Number.isInteger(n) || n < 1 || n > 999) {
      return setError('Isi angka 1 sampai 999.')
    }

    if (tables.some((t) => t.name === `Meja ${n}`)) {
      return setError(`Meja ${n} sudah ada.`)
    }

    run(() =>
        api('/tables', 'POST', {
          name: `Meja ${n}`,
          qr_token: crypto.randomUUID(),
          is_active: true,
        }),
    )

    setValue('')
  }

  if (query.isPending) {
    return <TablesLoadingSkeleton />
  }

  if (query.isError) {
    return (
        <ErrorState
            title="Meja gagal dimuat"
            description="Tidak bisa mengambil daftar meja saat ini. Pastikan koneksi lancar lalu coba muat ulang."
            error={query.error}
            retrying={query.isFetching}
            onRetry={() => query.refetch()}
        />
    )
  }

  return (
      <div className="space-y-4">
        <form
            onSubmit={onSubmit}
            noValidate
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
        >
          <label htmlFor="meja" className="block text-sm font-semibold text-stone-900">
            Tambah nomor meja
          </label>
          <p className="mt-0.5 text-xs text-stone-500">
            Masukkan angka 1 sampai 999 untuk membuat QR meja baru.
          </p>

          <div className="mt-3 flex gap-2">
            <input
                id="meja"
                type="number"
                min="1"
                max="999"
                placeholder="Contoh: 12"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 outline-none transition focus:border-[#603a1f] focus:bg-white focus:ring-2 focus:ring-[#fbe0c3]"
            />

            <button
                type="submit"
                disabled={query.isFetching}
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-[#603a1f] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4b2d18] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="M12 5v14" />
              </svg>
              <span>Tambah</span>
            </button>
          </div>

          {error && (
              <p role="alert" className="mt-2.5 text-xs font-medium text-red-700">
                {error}
              </p>
          )}
        </form>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <svg
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1)
                }}
                placeholder="Cari meja..."
                aria-label="Cari meja"
                className="w-full rounded-xl border border-stone-200 bg-white py-2.5 pl-10 pr-3.5 text-sm text-stone-900 shadow-xs outline-none transition focus:border-[#603a1f] focus:ring-2 focus:ring-[#fbe0c3]"
            />
          </div>

          <div ref={sortRef} className="relative shrink-0">
            <button
                type="button"
                onClick={() => setSortOpen((prev) => !prev)}
                aria-expanded={sortOpen}
                aria-haspopup="menu"
                className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium shadow-xs transition-colors sm:w-auto ${
                    sortOpen
                        ? 'border-[#603a1f] bg-[#fbe0c3]/40 text-[#3b2a20]'
                        : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
            >
              <svg
                  className="h-4 w-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
              >
                <path d="m3 16 4 4 4-4" />
                <path d="M7 20V4" />
                <path d="m21 8-4-4-4 4" />
                <path d="M17 4v16" />
              </svg>
              <span>{activeSortLabel}</span>
              <span className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] font-semibold text-stone-600">
              {safeLimit}
            </span>
            </button>

            {sortOpen && (
                <div
                    role="menu"
                    className="absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-stone-200 bg-white p-2 shadow-lg"
                >
                  <div className="mb-1 flex items-center justify-between border-b border-stone-100 px-2 pb-1.5">
                <span className="text-xs font-semibold text-stone-500">
                  Urutkan &amp; limit
                </span>
                    <button
                        type="button"
                        onClick={() => setSortOpen(false)}
                        aria-label="Tutup menu urutkan"
                        className="cursor-pointer rounded-md p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                    >
                      <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex flex-col gap-0.5">
                    {SORT_OPTIONS.map((option) => {
                      const selected = sortBy === option.value
                      return (
                          <button
                              key={option.value}
                              type="button"
                              role="menuitemradio"
                              aria-checked={selected}
                              onClick={() => {
                                setSortBy(option.value)
                                setPage(1)
                              }}
                              className={`flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                                  selected
                                      ? 'bg-[#fbe0c3]/60 font-medium text-[#3b2a20]'
                                      : 'text-stone-700 hover:bg-stone-100'
                              }`}
                          >
                            <span>{option.label}</span>
                            {selected && (
                                <svg
                                    className="h-4 w-4 text-[#603a1f]"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                  <path d="M20 6 9 17l-5-5" />
                                </svg>
                            )}
                          </button>
                      )
                    })}
                  </div>

                  <div className="mt-2 border-t border-stone-100 px-2 pt-2">
                    <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-500">
                    Per halaman
                  </span>
                      <span className="text-[11px] text-stone-400">Maks. 50</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {LIMIT_OPTIONS.map((limit) => {
                        const active = safeLimit === limit
                        return (
                            <button
                                key={limit}
                                type="button"
                                onClick={() => {
                                  setPageSize(limit)
                                  setPage(1)
                                }}
                                className={`cursor-pointer rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                                    active
                                        ? 'bg-[#603a1f] text-white'
                                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                                }`}
                            >
                              {limit}
                            </button>
                        )
                      })}
                    </div>
                  </div>
                </div>
            )}
          </div>
        </div>

        {totalItems > 0 && (
            <div className="flex items-center justify-between gap-2 text-xs text-stone-500">
              <p>
                Menampilkan {startIndex + 1}-{endIndex} dari {totalItems} meja
                {search.trim() && ` (total ${tables.length} meja)`}
              </p>
              {query.isFetching && (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#603a1f]">
              <svg
                  className="h-3.5 w-3.5 animate-spin"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  aria-hidden="true"
              >
                <circle cx="12" cy="12" r="9" className="opacity-25" />
                <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
              </svg>
              <span>Memperbarui...</span>
            </span>
              )}
            </div>
        )}

        {tables.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-stone-700">Belum ada meja.</p>
              <p className="mt-1 text-xs text-stone-500">
                Tambahkan nomor meja di atas untuk mulai membuat QR code.
              </p>
            </div>
        ) : filteredTables.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
              <p className="text-sm font-medium text-stone-700">
                Meja tidak ditemukan.
              </p>
              <button
                  type="button"
                  onClick={() => {
                    setSearch('')
                    setPage(1)
                  }}
                  className="mt-2.5 cursor-pointer text-xs font-medium text-[#603a1f] underline"
              >
                Reset pencarian
              </button>
            </div>
        ) : (
            <>
              <ul
                  className={`grid grid-cols-2 gap-3 transition-opacity duration-200 lg:grid-cols-4 ${
                      query.isFetching ? 'opacity-70' : 'opacity-100'
                  }`}
              >
                {paginatedTables.map((t) => (
                    <TableQrCard
                        key={t.id}
                        table={t}
                        disabled={query.isFetching}
                        onDelete={() => setDeleteTarget({ id: t.id, name: t.name })}
                    />
                ))}
              </ul>

              {totalPages > 1 && (
                  <nav
                      aria-label="Navigasi halaman meja"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-4 py-3 shadow-xs"
                  >
                    <p className="text-xs text-stone-500">
                      Halaman <span className="font-semibold text-stone-800">{currentPage}</span> dari{' '}
                      <span className="font-semibold text-stone-800">{totalPages}</span>
                    </p>

                    <div className="flex items-center gap-1">
                      <button
                          type="button"
                          disabled={currentPage === 1}
                          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                          aria-label="Halaman sebelumnya"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-200 text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                          <path d="m15 18-6-6 6-6" />
                        </svg>
                      </button>

                      {pageNumbers.map((item, idx) =>
                              item === 'ellipsis' ? (
                                  <span
                                      key={`ellipsis-${idx}`}
                                      className="px-1.5 text-xs text-stone-400"
                                  >
                      ...
                    </span>
                              ) : (
                                  <button
                                      key={item}
                                      type="button"
                                      onClick={() => setPage(item)}
                                      aria-current={item === currentPage ? 'page' : undefined}
                                      className={`inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2 text-xs font-semibold transition-colors ${
                                          item === currentPage
                                              ? 'bg-[#603a1f] text-white'
                                              : 'border border-stone-200 text-stone-700 hover:bg-stone-50'
                                      }`}
                                  >
                                    {item}
                                  </button>
                              ),
                      )}

                      <button
                          type="button"
                          disabled={currentPage === totalPages}
                          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                          aria-label="Halaman berikutnya"
                          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-stone-200 text-stone-700 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <svg
                            className="h-4 w-4"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </div>
                  </nav>
              )}
            </>
        )}
        <ActionDialog
            open={Boolean(deleteTarget)}
            variant="warning"
            destructive
            loading={deleting}
            title={`Hapus ${deleteTarget?.name ?? 'meja'}?`}
            description="QR code meja ini tidak akan bisa digunakan lagi setelah dihapus."
            confirmText="Ya, hapus"
            cancelText="Batal"
            onClose={() => setDeleteTarget(null)}
            onConfirm={confirmDelete}
        />
      </div>
  )
}