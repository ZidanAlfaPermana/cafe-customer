import { useMutation, useQuery } from '@tanstack/react-query'
import {
  fetchOrders,
  updateOrderStatus,
} from '../../api/order'
import type { OrderStatus } from '../../types/order'
import OrderCard from '../components/OrderCard'

export default function OrdersPage() {
  const query = useQuery({
    queryKey: ['staff-orders'],
    queryFn: () =>
      fetchOrders({
        limit: 100,
      }),
    refetchInterval: 5000,
  })

  const mutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string
      status: OrderStatus
    }) => updateOrderStatus(id, status),

    onSuccess: () => {
      query.refetch()
    },
  })

  const orders = query.data ?? []

  if (query.isPending) {
    return (
      <div className="p-6">
        <p>Memuat pesanan...</p>
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="p-6">
        <p className="text-red-700">
          Pesanan gagal dimuat.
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

  function handleChange(
    id: string,
    status: OrderStatus,
  ) {
    mutation.mutate({
      id,
      status,
    })
  }

  // Hanya pesanan yang masih aktif
  const activeOrders = orders.filter(
    (order) =>
      order.status !== 'COMPLETED' &&
      order.status !== 'EXPIRED' &&
      order.status !== 'CANCELED',
  )

  return (
    <div className="p-6">
      {/* Header */}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold">
          Pesanan Masuk
        </h1>

        <p className="mt-1 text-sm text-stone-600">
          Kelola pesanan pelanggan yang sedang diproses.
        </p>
      </div>

      <span className="w-fit rounded-lg bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900">
        {activeOrders.length} aktif
      </span>
    </div>

      {/* Active Orders */}
      {activeOrders.length === 0 ? (
        <div className="mt-6 rounded-xl bg-white p-6 text-center text-stone-500 shadow-sm">
          Belum ada pesanan masuk.
        </div>
      ) : (
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {activeOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onChange={(status) =>
                handleChange(order.id, status)
              }
            />
          ))}
        </div>
      )}

      {/* Mutation Status */}
      {mutation.isPending && (
        <p className="fixed bottom-4 right-4 rounded-lg bg-stone-900 px-4 py-2 text-sm text-white">
          Memperbarui pesanan...
        </p>
      )}

      {mutation.isError && (
        <p className="fixed bottom-4 right-4 rounded-lg bg-red-700 px-4 py-2 text-sm text-white">
          Gagal memperbarui status.
        </p>
      )}
    </div>
  )
}