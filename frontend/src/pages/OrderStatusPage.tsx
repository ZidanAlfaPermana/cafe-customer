import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchOrder } from '../api/order'
import Header from '../components/Header'
import { formatRupiah } from '../lib/format'
import { ListSkeleton } from '../components/Skeleton'

const steps = [
  {
    status: 'WAITING_PAYMENT',
    title: 'Menunggu Pembayaran',
    text: 'Pesanan sedang menunggu pembayaran.',
  },
  {
    status: 'PAID',
    title: 'Pembayaran Diterima',
    text: 'Pembayaran pesanan sudah diterima.',
  },
  {
    status: 'PREPARING',
    title: 'Pesanan Diproses',
    text: 'Pesanan sedang disiapkan oleh cafe.',
  },
  {
    status: 'COMPLETED',
    title: 'Pesanan Selesai',
    text: 'Pesanan sudah selesai. Selamat menikmati!',
  },
] as const

const statusLabel: Record<string, string> = {
  WAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Pembayaran Diterima',
  PREPARING: 'Pesanan Diproses',
  COMPLETED: 'Pesanan Selesai',
  EXPIRED: 'Pesanan Kedaluwarsa',
  CANCELED: 'Pesanan Dibatalkan',
}

export default function OrderStatusPage() {
  // Router menggunakan :nomor
  const { nomor = '' } = useParams()

  const query = useQuery({
    queryKey: ['order', nomor],
    queryFn: () => fetchOrder(nomor),
    enabled: !!nomor,
    retry: false,

    refetchInterval: (q) => {
      const status = q.state.data?.status

      if (
        status === 'COMPLETED' ||
        status === 'EXPIRED' ||
        status === 'CANCELED'
      ) {
        return false
      }

      return 3000
    },
  })

  if (query.isPending) {
    return <ListSkeleton />
  }

  if (query.isError || !query.data) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />

        <main className="p-6">
          <p className="text-stone-700">
            Pesanan tidak ditemukan.
          </p>

          <Link
            to="/cek-pesanan"
            className="mt-2 inline-block underline"
          >
            Kembali ke pesanan saya
          </Link>
        </main>
      </div>
    )
  }

  const order = query.data
  const items = order.items ?? []

  const current = steps.findIndex(
    (step) => step.status === order.status,
  )

  const isCanceled = order.status === 'CANCELED'
  const isExpired = order.status === 'EXPIRED'

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />

      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold">
          Pesanan #{order.orderCode}
        </h1>

        <p className="mt-1 text-stone-600">
          {order.customerName} · Meja {order.tableId}
        </p>

        {/* Current status */}
        <div aria-live="polite">
          {order.status === 'WAITING_PAYMENT' && (
            <p className="mt-4 rounded-lg bg-amber-100 p-3 font-semibold text-amber-900">
              Pesanan berhasil dibuat dan menunggu pembayaran.
            </p>
          )}

          {order.status === 'PAID' && (
            <p className="mt-4 rounded-lg bg-blue-100 p-3 font-semibold text-blue-800">
              Pembayaran diterima. Pesanan akan segera diproses.
            </p>
          )}

          {order.status === 'PREPARING' && (
            <p className="mt-4 rounded-lg bg-amber-100 p-3 font-semibold text-amber-900">
              Pesananmu sedang disiapkan.
            </p>
          )}

          {order.status === 'COMPLETED' && (
            <p className="mt-4 rounded-lg bg-green-100 p-3 font-semibold text-green-800">
              🎉 Pesananmu sudah selesai!
            </p>
          )}

          {isExpired && (
            <p className="mt-4 rounded-lg bg-stone-200 p-3 font-semibold text-stone-700">
              Pesanan sudah kedaluwarsa.
            </p>
          )}

          {isCanceled && (
            <p className="mt-4 rounded-lg bg-red-100 p-3 font-semibold text-red-800">
              Pesanan dibatalkan.
            </p>
          )}
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {/* Timeline */}
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">
              Status Pesanan
            </h2>

            <ol className="mt-5 space-y-5">
              {steps.map((step, i) => {
                const completed = current >= i

                return (
                  <li
                    key={step.status}
                    className={`flex gap-3 ${
                      completed ? '' : 'opacity-40'
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        completed
                          ? 'bg-green-600 text-white'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {completed ? '✓' : i + 1}
                    </span>

                    <div>
                      <p className="font-semibold">
                        {step.title}
                      </p>

                      <p className="text-sm text-stone-600">
                        {step.text}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ol>

            {(isExpired || isCanceled) && (
              <div className="mt-5 rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
                Status akhir:{' '}
                <strong>
                  {statusLabel[order.status]}
                </strong>
              </div>
            )}
          </div>

          {/* Order detail */}
          <div className="self-start rounded-xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">
              Detail Pesanan
            </h2>

            <div className="mt-4 space-y-3">
              {items.length === 0 ? (
                <p className="text-sm text-stone-500">
                  Detail menu belum tersedia.
                </p>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id ?? item.menuId}
                    className="flex justify-between gap-4"
                  >
                    <div>
                      <p className="font-medium">
                        {item.menuNameSnapshot}
                      </p>

                      <p className="text-sm text-stone-500">
                        {item.qty} ×{' '}
                        {formatRupiah(item.unitPrice)}
                      </p>

                      {item.note && (
                        <p className="text-xs text-stone-500">
                          Catatan: {item.note}
                        </p>
                      )}
                    </div>

                    <span className="font-medium">
                      {formatRupiah(item.subtotal)}
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 flex justify-between border-t pt-3 font-bold">
              <span>Total</span>

              <span>
                {formatRupiah(order.totalAmount)}
              </span>
            </div>

            <div className="mt-4 rounded-lg bg-[#f6e3c3] p-3 text-sm">
              <p className="font-semibold">
                Metode Pembayaran
              </p>

              <p className="mt-1 text-stone-700">
                {order.paymentMethod === 'QRIS'
                  ? 'QRIS'
                  : 'Cash'}
              </p>
            </div>

            {order.customerNote && (
              <div className="mt-3 rounded-lg bg-stone-100 p-3 text-sm">
                <p className="font-semibold">
                  Catatan Pesanan
                </p>

                <p className="mt-1 text-stone-600">
                  {order.customerNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}