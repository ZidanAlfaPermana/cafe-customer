import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchOrders, updateOrderStatus } from '../../api/order'
import type { Order, OrderStatus } from '../../types/order'
import { useListControls } from '../useListControls'
import { Toolbar, ListInfo, Pagination } from '../components/ListControls'
import OrderCard from '../components/OrderCard'

const FINAL_STATUSES = new Set<OrderStatus>(['COMPLETED', 'EXPIRED', 'CANCELED'])

const ORDER_SORT_OPTIONS = [
  { label: 'Terbaru', compare: (a: Order, b: Order) => b.createdAt.localeCompare(a.createdAt) },
  { label: 'Terlama', compare: (a: Order, b: Order) => a.createdAt.localeCompare(b.createdAt) },
  { label: 'Total terbesar', compare: (a: Order, b: Order) => b.totalAmount - a.totalAmount },
  { label: 'Total terkecil', compare: (a: Order, b: Order) => a.totalAmount - b.totalAmount },
]

function OrdersSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-stone-200" />
      <div className="h-10 animate-pulse rounded-xl bg-stone-100" />
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-80 animate-pulse rounded-2xl bg-stone-100" />
        ))}
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: ['staff-orders'],
    queryFn: () => fetchOrders({ limit: 100 }),
    refetchInterval: 5000,
  })

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['staff-orders'] })
      queryClient.invalidateQueries({ queryKey: ['staff-order-history'] })
    },
  })

  const activeOrders = (query.data ?? []).filter((order) => !FINAL_STATUSES.has(order.status))

  const controls = useListControls(
    activeOrders,
    (order) => `${order.orderCode} ${order.table?.name ?? order.tableId} ${order.customerName}`,
    ORDER_SORT_OPTIONS,
  )

  if (query.isPending) return <OrdersSkeleton />

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
        <p className="font-medium text-red-700">Pesanan gagal dimuat.</p>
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-800">Pesanan Masuk</h1>
          <p className="mt-1 text-sm text-stone-600">Kelola pesanan pelanggan yang sedang diproses.</p>
        </div>
        <span className="w-fit rounded-lg bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900">
          {activeOrders.length} aktif
        </span>
      </div>

      <Toolbar list={controls} />
      <ListInfo list={controls} itemLabel="pesanan" />

      {activeOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-medium text-stone-700">Belum ada pesanan masuk.</p>
          <p className="mt-1 text-xs text-stone-500">Pesanan pelanggan yang aktif akan muncul di sini.</p>
        </div>
      ) : controls.total === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-medium text-stone-700">Pesanan tidak ditemukan.</p>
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
          <div
            className={`grid gap-5 transition-opacity duration-200 lg:grid-cols-2 ${
              query.isFetching ? 'opacity-70' : 'opacity-100'
            }`}
          >
            {controls.pageItems.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onChange={(status) => mutation.mutate({ id: order.id, status })}
              />
            ))}
          </div>
          <Pagination list={controls} itemLabel="pesanan" />
        </>
      )}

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