import { useQuery } from '@tanstack/react-query'
import { fetchOrders } from '../../api/order'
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

function HistorySkeleton() {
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

export default function OrderHistoryPage() {
  const query = useQuery({
    queryKey: ['staff-order-history'],
    queryFn: () => fetchOrders({ limit: 100 }),
    refetchInterval: 5000,
  })

  const historyOrders = (query.data ?? []).filter((order) => FINAL_STATUSES.has(order.status))

  const controls = useListControls(
    historyOrders,
    (order) => `${order.orderCode} ${order.table?.name ?? order.tableId} ${order.customerName}`,
    ORDER_SORT_OPTIONS,
  )

  if (query.isPending) return <HistorySkeleton />

  if (query.isError) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6">
        <p className="font-medium text-red-700">Riwayat pesanan gagal dimuat.</p>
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
          <h1 className="text-2xl font-bold text-stone-800">Riwayat Pesanan</h1>
          <p className="mt-1 text-sm text-stone-600">Daftar pesanan yang sudah selesai atau berakhir.</p>
        </div>
        <span className="w-fit rounded-lg bg-stone-100 px-3 py-1.5 text-sm font-semibold text-stone-700">
          {historyOrders.length} pesanan
        </span>
      </div>

      <Toolbar list={controls} />
      <ListInfo list={controls} itemLabel="pesanan" />

      {historyOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center">
          <p className="text-sm font-medium text-stone-700">Belum ada riwayat pesanan.</p>
          <p className="mt-1 text-xs text-stone-500">Pesanan yang selesai atau berakhir akan muncul di sini.</p>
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
              <OrderCard key={order.id} order={order} onChange={() => {}} />
            ))}
          </div>
          <Pagination list={controls} itemLabel="pesanan" />
        </>
      )}
    </div>
  )
}