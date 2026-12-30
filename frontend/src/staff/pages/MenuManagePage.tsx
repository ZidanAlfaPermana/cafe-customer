import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { deleteProduct, products, setAvailability } from '../../mocks/menu'
import { formatRupiah } from '../../lib/format'

export default function MenuManagePage() {
  const client = useQueryClient()
  const [, setVersion] = useState(0)

  function refresh() {
    setVersion((v) => v + 1)
    client.invalidateQueries({ queryKey: ['products'] })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Daftar Menu</h2>
        <Link to="/petugas/menu/tambah" className="rounded-full bg-[#603a1f] px-5 py-2 text-white">+ Tambah Menu</Link>
      </div>

      {products.length === 0 && <p>Belum ada menu.</p>}
      <ul className="space-y-2">
        {products.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-3">
            <img src={p.imageUrl} alt="" className="h-12 w-12 rounded-lg bg-stone-100 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{p.name}</p>
              <p className="text-sm text-stone-600">{formatRupiah(p.price)}</p>
            </div>
            <button
              onClick={() => { setAvailability(p.id, !p.isAvailable); refresh() }}
              className={`rounded-full px-3 py-1 text-sm ${p.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
            >
              {p.isAvailable ? 'Tersedia' : 'Habis'}
            </button>
            <Link to={`/petugas/menu/${p.id}/edit`} className="text-sm underline">Edit</Link>
            <button
              onClick={() => {
                if (window.confirm(`Hapus ${p.name}?`)) { deleteProduct(p.id); refresh() }
              }}
              className="text-sm text-red-700"
            >
              Hapus
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}