import { useQuery } from '@tanstack/react-query'
import { fetchOrders } from '../../api/order'
import OrderCard from '../components/OrderCard'

export default function OrderHistoryPage() {
  const query = useQuery({
    queryKey: ['staff-order-history'],
    queryFn: () =>
      fetchOrders({
        limit: 100,
      }),
    refetchInterval: 5000,
  })

  const orders = query.data ?? []

  if (query.isPending) {
    return (
      <div className="p-6">
        <p>Memuat riwayat pesanan...</p>
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="p-6">
        <p className="text-red-700">
          Riwayat pesanan gagal dimuat.
        </p>

        <button
          type="button"
          onClick={() => query.refetch()}
          className="mt-2 underline"
        >
          Coba lagi
        </button>
      </div>
    )
  }

  // Hanya pesanan yang sudah selesai / expired / canceled
  const historyOrders = orders.filter(
    (order) =>
      order.status === 'COMPLETED' ||
      order.status === 'EXPIRED' ||
      order.status === 'CANCELED',
  )

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Riwayat Pesanan
          </h1>

          <p className="mt-1 text-sm text-stone-600">
            Daftar pesanan yang sudah selesai atau berakhir.
          </p>
        </div>

        <span className="rounded-full bg-stone-100 px-3 py-1 text-sm font-semibold text-stone-700">
          {historyOrders.length} pesanan
        </span>
      </div>

      {/* History */}
      {historyOrders.length === 0 ? (
        <div className="mt-6 rounded-xl bg-white p-6 text-center text-stone-500 shadow-sm">
          Belum ada riwayat pesanan.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {historyOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onChange={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  )
}