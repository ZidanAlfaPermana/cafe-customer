import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ChevronRight, ShoppingCart } from 'lucide-react'
import { fetchCategories, fetchProducts } from '../api/menu'
import { useCart } from '../cart/useCart'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'
import { MenuSkeleton } from '../components/Skeleton'
import ErrorState from '../staff/components/ErrorState'

export default function MenuPage() {
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const { addItem } = useCart()

  const productsQuery = useQuery({ queryKey: ['products'], queryFn: fetchProducts })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (productsQuery.data ?? []).filter(
      (p) => (categoryId === null || p.categoryId === categoryId) && p.name.toLowerCase().includes(q),
    )
  }, [productsQuery.data, categoryId, search])

  if (productsQuery.isPending) return <MenuSkeleton />

  if (productsQuery.isError) {
    return (
      <ErrorState
        title="Menu gagal dimuat"
        error={productsQuery.error}
        retrying={productsQuery.isFetching}
        onRetry={() => productsQuery.refetch()}
      />
    )
  }

  const tabs = [{ id: null, name: 'All' }, ...(categoriesQuery.data ?? [])]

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

      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Apa yang kamu suka?</h1>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((c) => (
            <button
              key={c.name}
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

        <h2 className="mt-6 text-lg font-bold">Popular</h2>

        {visible.length === 0 ? (
          <p className="mt-4 text-stone-600">Tidak ada menu yang cocok.</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
            {visible.map((p) => (
              <li
                key={p.id}
                className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200/70 transition hover:-translate-y-0.5 hover:shadow-md hover:ring-[#603a1f]/35"
              >
                <Link
                  to={`/menu/${p.id}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#f3ede4]"
                >
                  <img
                    src={p.imageUrl ?? '/icon-192.png'}
                    alt={p.name}
                    loading="lazy"
                    className={`h-full w-full object-cover object-center transition duration-300 group-hover:scale-105 ${
                      !p.isAvailable ? 'opacity-75 grayscale' : ''
                    }`}
                  />
                  {!p.isAvailable && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-stone-900/80 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Habis
                    </span>
                  )}
                </Link>

                <div className="flex flex-1 flex-col justify-between p-3">
                  <Link to={`/menu/${p.id}`} className="flex items-center gap-0.5">
                    <span className="line-clamp-1 text-sm font-semibold text-stone-900 underline decoration-stone-300 decoration-1 underline-offset-4 transition group-hover:text-[#603a1f] group-hover:decoration-[#603a1f]">
                      {p.name}
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#603a1f]" />
                  </Link>

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#603a1f]">{formatRupiah(p.price)}</span>

                    {p.isAvailable && (
                      <button
                        type="button"
                        onClick={() =>
                          addItem({
                            productId: p.id,
                            name: p.name,
                            price: p.price,
                            imageUrl: p.imageUrl,
                            quantity: 1,
                          })
                        }
                        aria-label={`Tambah ${p.name} ke keranjang`}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#603a1f] text-white transition hover:bg-[#4b2d18] active:scale-95"
                      >
                        <ShoppingCart className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}