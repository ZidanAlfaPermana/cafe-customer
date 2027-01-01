import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { fetchOrder } from '../api/order'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'
import { getMyOrders } from '../lib/myOrders'
import { getTableId } from '../lib/table'
import ErrorState from '../staff/components/ErrorState'
import { ApiError } from '../api/client'

const STATUS_LABEL: Record<string, string> = {
  WAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Pembayaran Diterima',
  PREPARING: 'Pesanan Diproses',
  COMPLETED: 'Pesanan Selesai',
  EXPIRED: 'Kedaluwarsa',
  CANCELED: 'Dibatalkan',
}

async function fetchMyOrders() {
  const ids = getMyOrders()
  const tableId = getTableId()

  if (ids.length === 0 || !tableId) return []

  const results = await Promise.allSettled(ids.map((id) => fetchOrder(id)))
  const rejected = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected')

  const hasNonNotFoundError = rejected.some(
      (r) => !(r.reason instanceof ApiError && [400, 404].includes(r.reason.status)),
  )

  if (results.length > 0 && rejected.length === results.length && hasNonNotFoundError) {
    throw new Error('Pesanan gagal dimuat. Coba lagi nanti.')
  }

  const orders = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
  return orders.filter((order) => order.tableId === tableId)
}

export default function CheckOrderPage() {
  const query = useQuery({
    queryKey: ['my-orders'],
    queryFn: fetchMyOrders,
    refetchOnWindowFocus: false,
    retry: false,
  })
  const navigate = useNavigate()

  const orders = query.data ?? []

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />

      <main className="mx-auto max-w-lg p-4">
        <h1 className="text-2xl font-bold">Pesanan Saya</h1>

        {query.isPending && <p className="mt-4 text-stone-600">Memuat pesanan...</p>}

        {query.isError && (
          <ErrorState
            title="Pesanan gagal dimuat"
            error={query.error}
            retrying={query.isFetching}
            onRetry={() => query.refetch()}
            className="mt-4"
          />
        )}

        {!query.isPending && !query.isError && orders.length === 0 && (
            <div className="mt-4 flex min-h-[340px] items-center justify-center rounded-2xl border border-stone-200 bg-white px-6 py-12 text-center shadow-xs">
              <div className="flex max-w-xs flex-col items-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fbe0c3]/70 text-[#603a1f] ring-8 ring-[#fbe0c3]/30">
                  <svg
                      className="h-7 w-7"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                  >
                    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
                    <path d="M8 7h8" />
                    <path d="M8 11h8" />
                    <path d="M8 15h5" />
                  </svg>
                </div>

                <h2 className="mt-5 text-base font-bold text-stone-900">
                  Pesanan masih kosong
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-500">
                  Belum ada pesanan yang dibuat di meja ini. Silakan lihat menu dan pesan makanan atau minuman favoritmu.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  <button
                      type="button"
                      onClick={() => navigate(-1)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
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
                    <span>Kembali</span>
                  </button>

                  <Link
                      to="/menu"
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#603a1f] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#4b2d18]"
                  >
                    <span>Lihat Menu</span>
                  </Link>
                </div>
              </div>
            </div>
        )}

        <ul className="mt-4 space-y-3">
          {orders.map((order) => (
            <li key={order.id}>
              <Link
                to={`/pesanan/${order.id}`}
                className="block rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-bold">#{order.orderCode}</p>
                    <p className="mt-1 text-sm text-stone-600">
                      {order.items?.length ?? 0} item · {order.table?.name ?? order.tableId}
                    </p>
                    <p className="mt-2 font-semibold">{formatRupiah(order.totalAmount)}</p>
                    <p className="mt-2 text-sm font-medium text-amber-900">
                      {STATUS_LABEL[order.status] ?? order.status}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-semibold text-amber-900">Lihat →</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}