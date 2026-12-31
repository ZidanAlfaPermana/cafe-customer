import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchOrder } from '../api/order'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'
import { getMyOrders } from '../lib/myOrders'
import { getTableId } from '../lib/table'
import ErrorState from '../staff/components/ErrorState'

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

  // Pakai allSettled agar satu order gagal/404 tidak menggagalkan seluruh daftar
  const results = await Promise.allSettled(ids.map((id) => fetchOrder(id)))

  if (results.length > 0 && results.every((r) => r.status === 'rejected')) {
    throw new Error('Pesanan gagal dimuat. Coba lagi nanti.')
  }

  const orders = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
  if (!tableId) return []

  // Filter berdasarkan meja aktif agar pesanan meja lama tidak ikut tampil
  return orders.filter((order) => order.tableId === tableId)
}

export default function CheckOrderPage() {
  const query = useQuery({
    queryKey: ['my-orders'],
    queryFn: fetchMyOrders,
  })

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
          <p className="mt-4 text-stone-600">
            Belum ada pesanan.{' '}
            <Link to="/menu" className="font-medium underline">
              Lihat menu
            </Link>
          </p>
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