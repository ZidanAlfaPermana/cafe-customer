import {
  useEffect,
  useRef,
  useState,
} from 'react'

import type {
  ListControlsResult,
} from '../useListControls'

interface Props<T> {
  list: ListControlsResult<T>
  itemLabel?: string
}

const LIMIT_OPTIONS = [
  8,
  12,
  24,
  50,
]

function getPageNumbers(
  current: number,
  total: number,
): (number | 'ellipsis')[] {
  if (total <= 5) {
    return Array.from(
      { length: total },
      (_, index) => index + 1,
    )
  }

  const pages: (
    | number
    | 'ellipsis'
  )[] = [1]

  if (current > 3) {
    pages.push('ellipsis')
  }

  const start = Math.max(
    2,
    current - 1,
  )

  const end = Math.min(
    total - 1,
    current + 1,
  )

  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  if (current < total - 2) {
    pages.push('ellipsis')
  }

  pages.push(total)

  return pages
}

export function Toolbar<T>({
  list,
}: Props<T>) {
  const [sortOpen, setSortOpen] =
    useState(false)

  const sortRef =
    useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sortOpen) return

    function handleClickOutside(
      event: MouseEvent,
    ) {
      if (
        sortRef.current &&
        !sortRef.current.contains(
          event.target as Node,
        )
      ) {
        setSortOpen(false)
      }
    }

    function handleEscape(
      event: KeyboardEvent,
    ) {
      if (event.key === 'Escape') {
        setSortOpen(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleClickOutside,
    )

    document.addEventListener(
      'keydown',
      handleEscape,
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      )

      document.removeEventListener(
        'keydown',
        handleEscape,
      )
    }
  }, [sortOpen])

  const activeSortLabel =
    list.sortLabels[list.sort] ??
    'Urutkan'

  return (
    <div
      className="
        flex flex-col gap-2
        sm:flex-row sm:items-center
      "
    >
      <div className="relative flex-1">
        <svg
          className="
            pointer-events-none
            absolute left-3.5 top-1/2
            h-4 w-4
            -translate-y-1/2
            text-stone-400
          "
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle
            cx="11"
            cy="11"
            r="8"
          />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="search"
          value={list.search}
          onChange={(event) =>
            list.setSearch(
              event.target.value,
            )
          }
          placeholder="Cari..."
          aria-label="Cari"
          className="
            w-full rounded-xl
            border border-stone-200
            bg-white py-2.5
            pl-10 pr-3.5
            text-sm text-stone-900
            shadow-xs outline-none
            transition
            focus:border-[#603a1f]
            focus:ring-2
            focus:ring-[#fbe0c3]
          "
        />
      </div>

      <div
        ref={sortRef}
        className="relative shrink-0"
      >
        <button
          type="button"
          onClick={() =>
            setSortOpen(
              (previous) => !previous,
            )
          }
          aria-expanded={sortOpen}
          aria-haspopup="menu"
          className={`
            inline-flex w-full
            cursor-pointer items-center
            justify-center gap-2
            rounded-xl border
            px-4 py-2.5
            text-sm font-medium
            shadow-xs
            transition-colors
            sm:w-auto
            ${
              sortOpen
                ? `
                  border-[#603a1f]
                  bg-[#fbe0c3]/40
                  text-[#3b2a20]
                `
                : `
                  border-stone-200
                  bg-white text-stone-700
                  hover:bg-stone-50
                `
            }
          `}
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

          <span>
            {activeSortLabel}
          </span>

          <span
            className="
              rounded-md bg-stone-100
              px-1.5 py-0.5
              text-[11px] font-semibold
              text-stone-600
            "
          >
            {list.limit}
          </span>
        </button>

        {sortOpen && (
          <div
            role="menu"
            className="
              absolute right-0 z-20
              mt-2 w-60
              rounded-2xl
              border border-stone-200
              bg-white p-2
              shadow-lg
            "
          >
            <div
              className="
                mb-1 flex items-center
                justify-between
                border-b border-stone-100
                px-2 pb-1.5
              "
            >
              <span
                className="
                  text-xs font-semibold
                  text-stone-500
                "
              >
                Urutkan &amp; limit
              </span>

              <button
                type="button"
                onClick={() =>
                  setSortOpen(false)
                }
                aria-label="Tutup menu"
                className="
                  cursor-pointer
                  rounded-md p-1
                  text-stone-400
                  hover:bg-stone-100
                  hover:text-stone-700
                "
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

            <div
              className="
                flex flex-col gap-0.5
              "
            >
              {list.sortLabels.map(
                (label, index) => {
                  const selected =
                    list.sort === index

                  return (
                    <button
                      key={label}
                      type="button"
                      role="menuitemradio"
                      aria-checked={selected}
                      onClick={() => {
                        list.setSort(index)
                        setSortOpen(false)
                      }}
                      className={`
                        flex cursor-pointer
                        items-center
                        justify-between
                        rounded-lg
                        px-2.5 py-2
                        text-left text-sm
                        transition-colors
                        ${
                          selected
                            ? `
                              bg-[#fbe0c3]/60
                              font-medium
                              text-[#3b2a20]
                            `
                            : `
                              text-stone-700
                              hover:bg-stone-100
                            `
                        }
                      `}
                    >
                      <span>{label}</span>

                      {selected && (
                        <svg
                          className="
                            h-4 w-4
                            text-[#603a1f]
                          "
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
                },
              )}
            </div>

            <div
              className="
                mt-2 border-t
                border-stone-100
                px-2 pt-2
              "
            >
              <div
                className="
                  mb-1.5 flex
                  items-center
                  justify-between
                "
              >
                <span
                  className="
                    text-xs font-semibold
                    text-stone-500
                  "
                >
                  Per halaman
                </span>

                <span
                  className="
                    text-[11px]
                    text-stone-400
                  "
                >
                  Maks. 50
                </span>
              </div>

              <div
                className="
                  grid grid-cols-4 gap-1
                "
              >
                {LIMIT_OPTIONS.map(
                  (limit) => {
                    const active =
                      list.limit === limit

                    return (
                      <button
                        key={limit}
                        type="button"
                        onClick={() => {
                          list.setLimit(limit)
                          setSortOpen(false)
                        }}
                        className={`
                          cursor-pointer
                          rounded-lg py-1.5
                          text-xs font-semibold
                          transition-colors
                          ${
                            active
                              ? `
                                bg-[#603a1f]
                                text-white
                              `
                              : `
                                bg-stone-100
                                text-stone-700
                                hover:bg-stone-200
                              `
                          }
                        `}
                      >
                        {limit}
                      </button>
                    )
                  },
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function ListInfo<T>({
  list,
  itemLabel = 'data',
}: Props<T>) {
  if (list.total === 0) {
    return null
  }

  return (
    <div
      className="
        flex items-center
        justify-between gap-2
        text-xs text-stone-500
      "
    >
      <p>
        Menampilkan{' '}
        {list.startIndex + 1}-
        {list.endIndex} dari{' '}
        {list.total} {itemLabel}
      </p>
    </div>
  )
}

export function Pagination<T>({
  list,
  itemLabel = 'data',
}: Props<T>) {
  if (
    list.total === 0 ||
    list.totalPages <= 1
  ) {
    return null
  }

  const pageNumbers = getPageNumbers(
    list.page,
    list.totalPages,
  )

  return (
    <nav
      aria-label={`Navigasi halaman ${itemLabel}`}
      className="
        flex flex-wrap
        items-center
        justify-between gap-3
        rounded-2xl
        border border-stone-200
        bg-white px-4 py-3
        shadow-xs
      "
    >
      <p className="text-xs text-stone-500">
        Halaman{' '}
        <span
          className="
            font-semibold
            text-stone-800
          "
        >
          {list.page}
        </span>{' '}
        dari{' '}
        <span
          className="
            font-semibold
            text-stone-800
          "
        >
          {list.totalPages}
        </span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={list.page === 1}
          onClick={() =>
            list.setPage(
              list.page - 1,
            )
          }
          aria-label="Halaman sebelumnya"
          className="
            inline-flex h-8 w-8
            cursor-pointer
            items-center justify-center
            rounded-lg
            border border-stone-200
            text-stone-700
            hover:bg-stone-50
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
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

        {pageNumbers.map(
          (item, index) =>
            item === 'ellipsis' ? (
              <span
                key={`ellipsis-${index}`}
                className="
                  px-1.5
                  text-xs text-stone-400
                "
              >
                ...
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() =>
                  list.setPage(item)
                }
                aria-current={
                  item === list.page
                    ? 'page'
                    : undefined
                }
                className={`
                  inline-flex h-8
                  min-w-8
                  cursor-pointer
                  items-center
                  justify-center
                  rounded-lg
                  px-2
                  text-xs font-semibold
                  transition-colors
                  ${
                    item === list.page
                      ? `
                        bg-[#603a1f]
                        text-white
                      `
                      : `
                        border
                        border-stone-200
                        text-stone-700
                        hover:bg-stone-50
                      `
                  }
                `}
              >
                {item}
              </button>
            ),
        )}

        <button
          type="button"
          disabled={
            list.page === list.totalPages
          }
          onClick={() =>
            list.setPage(
              list.page + 1,
            )
          }
          aria-label="Halaman berikutnya"
          className="
            inline-flex h-8 w-8
            cursor-pointer
            items-center justify-center
            rounded-lg
            border border-stone-200
            text-stone-700
            hover:bg-stone-50
            disabled:cursor-not-allowed
            disabled:opacity-40
          "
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
  )
}