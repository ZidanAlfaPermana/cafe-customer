import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteMenu, fetchProducts, saveMenu } from '../../api/menu'
import { formatRupiah } from '../../lib/format'
import type { Product } from '../../types/menu' // sesuaikan path tipe jika berbeda
import { useListControls } from '../useListControls'
import { Toolbar, ListInfo, Pagination } from '../components/ListControls'

const PRODUCT_SORT_OPTIONS = [
  { label: 'Nama A - Z', compare: (a: Product, b: Product) => a.name.localeCompare(b.name, 'id', { numeric: true }) },
  { label: 'Nama Z - A', compare: (a: Product, b: Product) => b.name.localeCompare(a.name, 'id', { numeric: true }) },
  { label: 'Harga termurah', compare: (a: Product, b: Product) => a.price - b.price },
  { label: 'Harga termahal', compare: (a: Product, b: Product) => b.price - a.price },
]

function MenuSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-40 animate-pulse rounded-lg bg-stone-200" />
      <div className="h-10 animate-pulse rounded-xl bg-stone-100" />
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-100" />
        ))}
      </div>
    </div>
  )
}

export default function MenuManagePage() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['products'],
    queryFn: fetchProducts,
  })

  const action = useMutation({
    mutationFn: (run: () => Promise<unknown>) => run(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
  })

  const products = query.data ?? []
  const controls = useListControls(products, (product) => product.name, PRODUCT_SORT_OPTIONS)

  if (query.isPending) return <MenuSkeleton />

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
        <p className="font-medium text-red-700">Menu gagal dimuat.</p>
        <button
          type="button"
          onClick={() => query.refetch()}
          className="mt-2 text-sm font-medium text-red-800 underline"
        >
          Coba lagi
        </button>
      </div>
    )
  }

  function handleToggleAvailability(product: Product) {
    action.mutate(() =>
      saveMenu(
        {
          name: product.name,
          description: product.description ?? undefined,
          price: product.price,
          categoryId: product.categoryId || null,
          isAvailable: !product.isAvailable,
        },
        product.id,
      ),
    )
  }

  function handleDelete(product: Product) {
    if (!window.confirm(`Hapus ${product.name}?`)) return
    action.mutate(() => deleteMenu(product.id))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-800">Daftar Menu</h2>
          <p className="mt-1 text-sm text-stone-500">Kelola menu, harga, dan ketersediaan.</p>
        </div>
        <Link
          to="/petugas/menu/tambah"
          className="w-fit rounded-xl bg-[#603a1f] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#4d2f19]"
        >
          + Tambah Menu
        </Link>
      </div>

      {action.isError && (
        <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {action.error.message}. Menu yang pernah dipesan mungkin tidak bisa dihapus, tandai Habis saja.
        </div>
      )}

      <Toolbar list={controls} />
      <ListInfo list={controls} itemLabel="menu" />

      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-medium text-stone-700">Belum ada menu.</p>
          <p className="mt-1 text-xs text-stone-500">Tambahkan menu untuk mulai menerima pesanan.</p>
        </div>
      ) : controls.total === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-medium text-stone-700">Menu tidak ditemukan.</p>
          <button
            type="button"
            onClick={() => controls.setSearch('')}
            className="mt-2.5 cursor-pointer text-xs font-medium text-[#603a1f] underline"
          >
            Reset pencarian
          </button>
        </div>
      ) : (
        <>
          <ul
            className={`space-y-3 transition-opacity duration-200 ${
              query.isFetching ? 'opacity-70' : 'opacity-100'
            }`}
          >
            {controls.pageItems.map((p) => (
              <li key={p.id} className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-stone-100">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <img
                      src={p.imageUrl ?? '/icon-192.png'}
                      alt={p.name}
                      className="h-20 w-20 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-stone-800">{p.name}</p>
                      <p className="mt-1 text-sm font-medium text-[#603a1f]">{formatRupiah(p.price)}</p>
                      <p className="mt-1 text-xs text-stone-500">
                        {p.isAvailable ? 'Menu tersedia' : 'Menu habis'}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 border-t border-stone-100 pt-3 sm:border-0 sm:pt-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={p.isAvailable}
                      aria-label={`Ketersediaan ${p.name}`}
                      disabled={action.isPending}
                      onClick={() => handleToggleAvailability(p)}
                      className="flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span
                        className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${
                          p.isAvailable ? 'justify-end bg-green-600' : 'justify-start bg-stone-300'
                        }`}
                      >
                        <span className="h-5 w-5 rounded-full bg-white shadow" />
                      </span>
                      <span className="text-xs text-stone-600">{p.isAvailable ? 'Tersedia' : 'Habis'}</span>
                    </button>

                    <Link
                      to={`/petugas/menu/${p.id}/edit`}
                      className="text-sm font-medium text-stone-700 underline underline-offset-4 transition hover:text-[#603a1f]"
                    >
                      Edit
                    </Link>

                    <button
                      type="button"
                      disabled={action.isPending}
                      onClick={() => handleDelete(p)}
                      className="text-sm font-medium text-red-700 transition hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Pagination list={controls} itemLabel="menu" />
        </>
      )}
    </div>
  )
}