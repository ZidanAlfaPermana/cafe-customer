import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchOrder } from '../api/order'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'

const steps = [
  { status: 'NEW', title: 'Preparing...', text: 'Your order is being prepared.' },
  { status: 'READY', title: 'Ready', text: 'Your order is ready.' },
  { status: 'COMPLETED', title: 'Completed', text: 'Enjoy your meal!' },
]

export default function OrderStatusPage() {
  const { nomor = '' } = useParams()
  const query = useQuery({
    queryKey: ['order', nomor],
    queryFn: () => fetchOrder(nomor),
    retry: false,
    refetchInterval: (q) => {
      const status = q.state.data?.status
      return status === 'COMPLETED' || status === 'CANCELLED' ? false : 5000
    },
  })

  if (query.isPending) return <p className="p-6">Memuat pesanan...</p>

  if (!query.data) {
    return (
      <div className="p-6">
        <p>Pesanan tidak ditemukan.</p>
        <Link to="/menu" className="underline">Kembali ke menu</Link>
      </div>
    )
  }

  const order = query.data
  const current = steps.findIndex((s) => s.status === order.status)
  const pickupText =
    order.pickupMethod === 'PICK_UP'
      ? 'Please collect your order at the counter.'
      : "We'll bring your order to your table."

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold">Your Order #{order.orderNumber}</h1>
        <p className="text-stone-600">{order.customerName} · Table {order.tableCode}</p>

        <div aria-live="polite">
          {order.status === 'READY' && (
            <p className="mt-4 rounded-lg bg-green-100 p-3 font-semibold text-green-800">🔔 Pesananmu sudah siap!</p>
          )}
          {order.status === 'CANCELLED' && (
            <p className="mt-4 rounded-lg bg-red-100 p-3 font-semibold text-red-800">Pesanan dibatalkan.</p>
          )}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <ol className="space-y-5">
            {steps.map((step, i) => (
              <li key={step.status} className={`flex gap-3 ${i <= current ? '' : 'opacity-40'}`}>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${i <= current ? 'bg-green-600 text-white' : 'bg-stone-200'}`}>
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="text-sm">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="self-start rounded-xl bg-white p-4 shadow-sm">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between py-1">
                <span>{item.productName}</span>
                <span>{item.quantity}</span>
              </div>
            ))}
            <div className="mt-2 flex justify-between border-t pt-2 font-bold">
              <span>Total</span>
              <span>{formatRupiah(order.total)}</span>
            </div>
            {order.status !== 'CANCELLED' && (
              <p className="mt-3 rounded-lg bg-[#f6e3c3] p-3 text-sm">{pickupText}</p>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}