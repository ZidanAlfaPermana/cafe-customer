import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchCategories, fetchProducts } from '../api/menu'
import { useCart } from '../cart/useCart'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'

export default function MenuPage() {
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const { addItem } = useCart()
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: fetchProducts })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })

  if (productsQuery.isPending) return <p className="p-6">Memuat menu...</p>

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
          placeholder="🔍 Search menu..."
          aria-label="Cari menu"
          className="w-full rounded-lg bg-[#f1eadf] px-4 py-2 text-sm"
        />
      </Header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <h1 className="text-2xl font-bold md:text-3xl">What would you like?</h1>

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
                <Link to={`/menu/${p.id}`} className="block">
                  <img src={p.imageUrl} alt={p.name} className="h-32 w-full bg-stone-100 object-cover" />
                  <div className="p-3 pr-12">
                    <p className="text-sm font-semibold">{p.name}</p>
                    <p className="mt-1 text-sm text-stone-600">{formatRupiah(p.price)}</p>
                    {!p.isAvailable && <p className="text-xs font-bold text-red-700">Habis</p>}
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
                    className="absolute bottom-3 right-3 h-8 w-8 rounded-full bg-[#603a1f] text-xl text-white"
                  >
                    +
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