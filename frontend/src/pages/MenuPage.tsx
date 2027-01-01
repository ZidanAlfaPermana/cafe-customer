import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchCategories, fetchMenusSorted, fetchProducts } from '../api/menu'
import { useCart } from '../cart/useCart'
import Header from '../components/Header'
import {formatLiked, formatRupiah} from '../lib/format'
import { MenuSkeleton } from '../components/Skeleton'
import ErrorState from '../staff/components/ErrorState'


type MenuItem = {
  id: string
  name: string
  price: number
  imageUrl?: string | null
  categoryId?: string | null
  isAvailable: boolean
  likes: number
  sold: number
}

type RawMenuItem = {
  id: string
  name: string
  price: number
  imageUrl?: string | null
  image_url?: string | null
  categoryId?: string | null
  category_id?: string | null
  isAvailable?: boolean
  is_available?: boolean
  likes?: number
  likeCount?: number
  likesCount?: number
  like_count?: number
  totalLikes?: number
  sold?: number
  soldCount?: number
  sold_count?: number
  terjual?: number
  totalSold?: number
  total_sold?: number
}

function normalizeMenu(item: RawMenuItem): MenuItem {
  return {
    id: item.id,
    name: item.name,
    price: Number(item.price ?? 0),
    imageUrl: item.imageUrl ?? item.image_url ?? null,
    categoryId: item.categoryId ?? item.category_id ?? null,
    isAvailable: item.isAvailable ?? item.is_available ?? true,
    likes: Number(
        item.likes ??
        item.likeCount ??
        item.likesCount ??
        item.like_count ??
        item.totalLikes ??
        0,
    ),
    sold: Number(
        item.sold ??
        item.soldCount ??
        item.sold_count ??
        item.terjual ??
        item.totalSold ??
        item.total_sold ??
        0,
    ),
  }
}

function MenuCard({
                    item,
                    badge,
                    onAdd,
                  }: {
  item: MenuItem
  badge?: string
  onAdd: () => void
}) {
  return (
      <li className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/70 bg-white shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
        <Link
            to={`/menu/${item.id}`}
            className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-[#f3ede4]"
        >
          <img
              src={item.imageUrl ?? '/icon-192.png'}
              alt={item.name}
              loading="lazy"
              className={`h-full w-full object-cover object-center transition duration-300 group-hover:scale-105 ${
                  !item.isAvailable ? 'grayscale opacity-75' : ''
              }`}
          />

          {badge && item.isAvailable && (
              <span className="absolute left-2.5 top-2.5 rounded-full bg-[#3b2a20]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#fbe0c3] backdrop-blur-xs">
            {badge}
          </span>
          )}

          {!item.isAvailable && (
              <span className="absolute left-2.5 top-2.5 rounded-full bg-stone-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Habis
          </span>
          )}
        </Link>

        <div className="flex flex-1 flex-col justify-between p-3">
          <Link to={`/menu/${item.id}`} className="block cursor-pointer">
            <p className="line-clamp-1 text-sm font-semibold text-stone-900 group-hover:text-[#603a1f]">
              {item.name}
            </p>
          </Link>

          <div className="mt-2 space-y-2">
            <p className="text-sm font-bold text-[#603a1f]">
              {formatRupiah(item.price)}
            </p>

            <div className="flex items-center justify-between gap-2">
      <span
          className="inline-flex items-center gap-1 rounded-full bg-[#f8f3eb] px-2 py-1 text-[11px] font-semibold text-stone-600"
          aria-label={`${item.likes} suka`}
      >
        <svg
            className="h-3.5 w-3.5 shrink-0 text-rose-500"
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
        <span>{formatLiked(item.likes)}</span>
      </span>

              {item.isAvailable && (
                  <button
                      type="button"
                      onClick={onAdd}
                      aria-label={`Tambah ${item.name} ke keranjang`}
                      className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#603a1f] text-white transition hover:bg-[#4b2d18] active:scale-95"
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
                      <circle cx="8" cy="21" r="1" />
                      <circle cx="19" cy="21" r="1" />
                      <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                    </svg>
                  </button>
              )}
            </div>
          </div>
        </div>
      </li>
  )
}

export default function MenuPage() {
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const { addItem } = useCart()
  const categoryScrollRef = useRef<HTMLDivElement>(null)

  const productsQuery = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
    refetchOnMount: 'always',
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  })

  const popularQuery = useQuery({
    queryKey: ['menus', 'popular'],
    queryFn: async () => {
      const data = await fetchMenusSorted('popular', 'DESC', 100)
      return data.map((p) => normalizeMenu(p as RawMenuItem))
    },
    refetchOnMount: 'always',
  })

  const bestSellerQuery = useQuery({
    queryKey: ['menus', 'terjual'],
    queryFn: async () => {
      const data = await fetchMenusSorted('terjual', 'DESC', 100)
      return data.map((p) => normalizeMenu(p as RawMenuItem))
    },
    refetchOnMount: 'always',
  })

  useEffect(() => {
    const el = categoryScrollRef.current
    if (!el) return

    function handleWheel(event: WheelEvent) {
      if (!el) return
      const canScrollX = el.scrollWidth > el.clientWidth
      if (!canScrollX) return
      if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        event.preventDefault()
        el.scrollLeft += event.deltaY
      }
    }

    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', handleWheel)
    }
  }, [categoriesQuery.data])

  const allItems = useMemo(() => {
    return (productsQuery.data ?? []).map((p) => normalizeMenu(p as RawMenuItem))
  }, [productsQuery.data])

  const likesById = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of popularQuery.data ?? []) {
      map.set(item.id, item.likes)
    }
    return map
  }, [popularQuery.data])

  const soldById = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of bestSellerQuery.data ?? []) {
      map.set(item.id, item.sold)
    }
    return map
  }, [bestSellerQuery.data])

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allItems
        .filter(
            (p) =>
                (categoryId === null || p.categoryId === categoryId) &&
                p.name.toLowerCase().includes(q),
        )
        .map((p) => ({
          ...p,
          likes: likesById.get(p.id) ?? p.likes,
          sold: soldById.get(p.id) ?? p.sold,
        }))
  }, [allItems, likesById, soldById, categoryId, search])

  const popularItems = useMemo(() => {
    return (popularQuery.data ?? []).slice(0, 4)
  }, [popularQuery.data])

  const bestSellerItems = useMemo(() => {
    return (bestSellerQuery.data ?? []).slice(0, 4)
  }, [bestSellerQuery.data])

  if (productsQuery.isPending) return <MenuSkeleton />

  if (productsQuery.isError) {
    return (
        <ErrorState
            fullScreen
            title="Menu gagal dimuat"
            error={productsQuery.error}
            retrying={productsQuery.isFetching}
            onRetry={() => productsQuery.refetch()}
        />
    )
  }

  const tabs = [{ id: null, name: 'All' }, ...(categoriesQuery.data ?? [])]
  const isFiltering = categoryId !== null || search.trim().length > 0

  function handleAddToCart(item: MenuItem) {
    addItem({
      productId: item.id,
      name: item.name,
      price: item.price,
      imageUrl: item.imageUrl ?? undefined,
      quantity: 1,
    })
  }

  return (
      <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
        <Header>
          <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu..."
              aria-label="Cari menu"
              className="w-full rounded-lg bg-[#f1eadf] px-4 py-2 text-sm outline-none ring-1 ring-stone-200/70 focus:ring-[#603a1f]"
          />
        </Header>

        <main className="mx-auto max-w-5xl space-y-8 px-4 py-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
              Apa yang kamu suka?
            </h1>

            <div
                ref={categoryScrollRef}
                className="mt-4 flex gap-2 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((c) => (
                  <button
                      key={c.id ?? 'all'}
                      type="button"
                      onClick={() => setCategoryId(c.id)}
                      className={`shrink-0 cursor-pointer rounded-full px-5 py-2 text-sm font-semibold transition ${
                          categoryId === c.id
                              ? 'bg-[#603a1f] text-white'
                              : 'bg-[#eee5d8] text-stone-800 hover:bg-[#e5d9c7]'
                      }`}
                  >
                    {c.name}
                  </button>
              ))}
            </div>
          </div>

          {!isFiltering && popularItems.length > 0 && (
              <section aria-labelledby="section-popular">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                  <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </span>
                    <div>
                      <h2 id="section-popular" className="text-lg font-bold leading-tight">
                        Popular
                      </h2>
                      <p className="text-xs text-stone-500">Paling banyak disukai pelanggan</p>
                    </div>
                  </div>
                </div>

                <ul className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {popularItems.map((item) => (
                      <MenuCard
                          key={`popular-${item.id}`}
                          item={item}
                          badge="Populer"
                          onAdd={() => handleAddToCart(item)}
                      />
                  ))}
                </ul>
              </section>
          )}

          {!isFiltering && bestSellerItems.length > 0 && (
              <section aria-labelledby="section-terjual">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#fbe0c3] text-[#603a1f]">
                  <svg
                      className="h-4 w-4"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                  >
                    <path d="M22 7 13.5 15.5l-5-5L2 17" />
                    <path d="M16 7h6v6" />
                  </svg>
                </span>
                    <div>
                      <h2 id="section-terjual" className="text-lg font-bold leading-tight">
                        Paling Terjual
                      </h2>
                      <p className="text-xs text-stone-500">Favorit yang paling sering dipesan</p>
                    </div>
                  </div>
                </div>

                <ul className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {bestSellerItems.map((item) => (
                      <MenuCard
                          key={`terjual-${item.id}`}
                          item={item}
                          badge={item.sold > 0 ? `${item.sold} terjual` : 'Terlaris'}
                          onAdd={() => handleAddToCart(item)}
                      />
                  ))}
                </ul>
              </section>
          )}

          <section aria-labelledby="section-semua">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 id="section-semua" className="text-lg font-bold leading-tight">
                  Semua Menu
                </h2>
                <p className="text-xs text-stone-500">
                  {visible.length} menu tersedia untuk dilihat
                </p>
              </div>
            </div>

            {visible.length === 0 ? (
                <div className="mt-3 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
                  <p className="text-sm font-medium text-stone-700">
                    Tidak ada menu yang cocok.
                  </p>
                  <button
                      type="button"
                      onClick={() => {
                        setSearch('')
                        setCategoryId(null)
                      }}
                      className="mt-2 cursor-pointer text-xs font-semibold text-[#603a1f] underline"
                  >
                    Reset filter
                  </button>
                </div>
            ) : (
                <ul className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
                  {visible.map((item) => (
                      <MenuCard
                          key={`all-${item.id}`}
                          item={item}
                          onAdd={() => handleAddToCart(item)}
                      />
                  ))}
                </ul>
            )}
          </section>
        </main>
      </div>
  )
}