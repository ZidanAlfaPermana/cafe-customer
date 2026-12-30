import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { fetchOrder } from '../api/order'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'
import { getMyOrders } from '../lib/myOrders'

async function fetchMyOrders() {
  const results = await Promise.allSettled(getMyOrders().map(fetchOrder))
  return results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
}

export default function CheckOrderPage() {
  const query = useQuery({
    queryKey: ['my-orders'],
    queryFn: fetchMyOrders,
  })

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />

      <main className="mx-auto max-w-lg p-4">
        <h1 className="text-2xl font-bold">Pesanan Saya</h1>

        {query.isPending && (
          <p className="mt-4 text-stone-600">Memuat pesanan...</p>
        )}

        {query.isError && (
          <p className="mt-4 text-red-700">Pesanan gagal dimuat.</p>
        )}

        {query.data?.length === 0 && (
          <p className="mt-4 text-stone-600">
            Belum ada pesanan.{' '}
            <Link to="/menu" className="font-medium underline">
              Lihat menu
            </Link>
          </p>
        )}

        <ul className="mt-4 space-y-3">
          {query.data?.map((order) => (
            <li key={order.orderNumber}>
              <Link
                to={`/pesanan/${order.orderNumber}`}
                className="block rounded-xl bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="font-bold">#{order.orderNumber}</p>

                    <p className="mt-1 text-sm text-stone-600">
                      {order.items.length} item · Meja {order.tableCode}
                    </p>

                    <p className="mt-2 font-semibold">
                      {formatRupiah(order.total)}
                    </p>
                  </div>

                  <span className="shrink-0 text-sm font-semibold text-amber-900">
                    Lihat →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  )
}