import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { fetchCategories, fetchProducts } from '../api/menu'
import { useCart } from '../cart/useCart'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'
 import { MenuSkeleton } from '../components/Skeleton'

export default function MenuPage() {
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const { addItem } = useCart()
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: fetchProducts })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })


  if (productsQuery.isPending) return <MenuSkeleton />

  if (productsQuery.isError) {
    return (
      <div className="p-6">
        <p>Menu gagal dimuat.</p>
        <button onClick={() => productsQuery.refetch()} className="underline">Coba lagi</button>
      </div>
    )
  }

  const visible = productsQuery.data.filter(
    (p) =>
      (categoryId === null || p.categoryId === categoryId) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  )
  const tabs = [{ id: null, name: 'All' }, ...(categoriesQuery.data ?? [])]

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder=" Search menu..."
          aria-label="Cari menu"
          className="w-full rounded-lg bg-[#f1eadf] px-4 py-2 text-sm"
        />
      </Header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold md:text-3xl">Apa yang kamu suka?</h1>

        <div className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((c) => (
            <button
              key={c.name}
              onClick={() => setCategoryId(c.id)}
              className={`shrink-0 rounded-full px-5 py-2 text-sm font-semibold ${
                categoryId === c.id ? 'bg-[#603a1f] text-white' : 'bg-[#eee5d8]'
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
              <li key={p.id} className="relative overflow-hidden rounded-xl bg-white shadow-sm">
                <Link
                  to={`/menu/${p.id}`}
                  className="group block overflow-hidden rounded-xl transition hover:-translate-y-0.5">
                  <img
                    src={p.imageUrl ?? '/icon-192.png'}
                    alt={p.name}
                    className="h-32 w-full bg-stone-100 object-cover transition duration-300 group-hover:scale-[1.02]" />

                  <div className="p-3 pr-12">
                    <p className="flex items-center gap-1 text-sm font-semibold text-stone-800">
                      <span className="underline decoration-stone-400 underline-offset-4 transition group-hover:text-[#603a1f] group-hover:decoration-[#603a1f]">
                        {p.name}
                      </span>
                      <span className="text-sm text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#603a1f]">
                        →
                      </span>
                    </p>

                    <p className="mt-1 text-sm text-stone-600">
                      {formatRupiah(p.price)}
                    </p>

                    {!p.isAvailable && (
                      <p className="text-xs font-bold text-red-700">
                        Habis
                      </p>
                    )}
                  </div>
                </Link>
                {p.isAvailable && (
                  <button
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
                    className="absolute bottom-3 right-3 h-8 w-8 rounded-full bg-[#603a1f] text-xl text-white flex items-center justify-center">
                    <ShoppingCart className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}