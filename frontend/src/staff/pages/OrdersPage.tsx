import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchOrders, updateOrderStatus } from '../../api/order'
import type { Order } from '../../types/order'
import OrderCard from '../components/OrderCard'

export default function OrdersPage({ history = false }: { history?: boolean }) {
  const client = useQueryClient()
  const query = useQuery({ queryKey: ['orders'], queryFn: fetchOrders, refetchInterval: 5000 })
  const mutation = useMutation({
    mutationFn: (v: { nomor: string; status: Order['status'] }) => updateOrderStatus(v.nomor, v.status),
    onSuccess: () => client.invalidateQueries({ queryKey: ['orders'] }),
  })

  if (query.isPending) return <p>Memuat pesanan...</p>
  if (query.isError) return <p>Pesanan gagal dimuat.</p>

  const list = query.data.filter(
    (o) => (o.status === 'COMPLETED' || o.status === 'CANCELLED') === history,
  )
  const newCount = list.filter((o) => o.status === 'NEW').length

  return (
    <div className="space-y-4">
      {!history && newCount > 0 && (
        <p role="status" className="rounded-2xl bg-[#fbe0c3] p-5 text-xl font-bold">
          🔔 {newCount} pesanan baru masuk!
        </p>
      )}
      {list.length === 0 && <p>Belum ada pesanan.</p>}
      {list.map((order) => (
        <OrderCard
          key={order.orderNumber}
          order={order}
          onChange={(status) => mutation.mutate({ nomor: order.orderNumber, status })}
        />
      ))}
    </div>
  )
}