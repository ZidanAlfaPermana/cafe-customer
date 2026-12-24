import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchCategories, fetchProducts } from '../api/menu'
import { formatRupiah } from '../lib/format'

export default function MenuPage() {
  const [categoryId, setCategoryId] = useState<number | null>(null)
  const [search, setSearch] = useState('')

  const productsQuery = useQuery({ queryKey: ['products'], queryFn: fetchProducts })
  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories })

  if (productsQuery.isPending) {
    return <p className="p-6 text-stone-600">Memuat menu...</p>
  }

  if (productsQuery.isError) {
    return (
      <div className="p-6">
        <p className="text-stone-700">Menu gagal dimuat.</p>
        <button
          onClick={() => productsQuery.refetch()}
          className="mt-3 rounded-lg bg-amber-900 px-4 py-2 text-white"
        >
          Coba lagi
        </button>
      </div>
    )
  }

  const visible = productsQuery.data.filter(
    (p) =>
      (categoryId === null || p.categoryId === categoryId) &&
      p.name.toLowerCase().includes(search.toLowerCase()),
  )

  return (
    <div className="mx-auto max-w-3xl p-4">
      <h1 className="text-2xl font-bold text-amber-900">What would you like?</h1>

      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search menu..."
        className="mt-4 w-full rounded-lg border border-stone-300 px-3 py-2"
      />

      <div className="mt-4 flex gap-2 overflow-x-auto">
        <button
          onClick={() => setCategoryId(null)}
          className={`rounded-full px-4 py-1 ${categoryId === null ? 'bg-amber-900 text-white' : 'bg-stone-100'}`}
        >
          All
        </button>
        {(categoriesQuery.data ?? []).map((c) => (
          <button
            key={c.id}
            onClick={() => setCategoryId(c.id)}
            className={`rounded-full px-4 py-1 ${categoryId === c.id ? 'bg-amber-900 text-white' : 'bg-stone-100'}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 text-stone-600">Tidak ada menu yang cocok.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id} className="rounded-xl bg-white p-3 shadow">
              <Link to={`/menu/${p.id}`} className="block">
                <img src={p.imageUrl} alt={p.name} className="h-28 w-full rounded-lg bg-stone-100 object-cover" />
                <p className="mt-2 font-semibold">{p.name}</p>
                <p className="text-sm text-stone-600">{formatRupiah(p.price)}</p>
                {!p.isAvailable && <p className="text-sm font-semibold text-red-700">Habis</p>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}