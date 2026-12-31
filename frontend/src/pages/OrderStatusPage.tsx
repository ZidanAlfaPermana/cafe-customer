import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchOrder } from '../api/order'
import { ApiError } from '../api/client'
import Header from '../components/Header'
import { ListSkeleton } from '../components/Skeleton'
import { formatRupiah } from '../lib/format'
import ErrorState from '../staff/components/ErrorState'

const STEPS = [
  { status: 'WAITING_PAYMENT', title: 'Menunggu Pembayaran', text: 'Pesanan sedang menunggu pembayaran.' },
  { status: 'PAID', title: 'Pembayaran Diterima', text: 'Pembayaran pesanan sudah diterima.' },
  { status: 'PREPARING', title: 'Pesanan Diproses', text: 'Pesanan sedang disiapkan oleh cafe.' },
  { status: 'COMPLETED', title: 'Pesanan Selesai', text: 'Pesanan sudah selesai. Selamat menikmati!' },
] as const

const FINAL_STATUSES = new Set(['COMPLETED', 'EXPIRED', 'CANCELED'])

const STATUS_LABEL: Record<string, string> = {
  WAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Pembayaran Diterima',
  PREPARING: 'Pesanan Diproses',
  COMPLETED: 'Pesanan Selesai',
  EXPIRED: 'Pesanan Kedaluwarsa',
  CANCELED: 'Pesanan Dibatalkan',
}

const STATUS_BANNER: Record<string, { text: string; className: string }> = {
  WAITING_PAYMENT: {
    text: 'Pesanan berhasil dibuat dan menunggu pembayaran.',
    className: 'bg-amber-100 text-amber-900',
  },
  PAID: {
    text: 'Pembayaran diterima. Pesanan akan segera diproses.',
    className: 'bg-blue-100 text-blue-800',
  },
  PREPARING: {
    text: 'Pesananmu sedang disiapkan.',
    className: 'bg-amber-100 text-amber-900',
  },
  COMPLETED: {
    text: '🎉 Pesananmu sudah selesai!',
    className: 'bg-green-100 text-green-800',
  },
  EXPIRED: {
    text: 'Pesanan sudah kedaluwarsa.',
    className: 'bg-stone-200 text-stone-700',
  },
  CANCELED: {
    text: 'Pesanan dibatalkan.',
    className: 'bg-red-100 text-red-800',
  },
}

export default function OrderStatusPage() {
  // Route memakai parameter :nomor (bisa berisi id/kode pesanan)
  const { nomor = '' } = useParams()

  const query = useQuery({
    queryKey: ['order', nomor],
    queryFn: () => fetchOrder(nomor),
    enabled: Boolean(nomor),
    retry: false,
    // Hentikan polling saat pesanan sudah mencapai status final
    refetchInterval: (q) => {
      const status = q.state.data?.status
      return status && FINAL_STATUSES.has(status) ? false : 3000
    },
  })

  if (query.isPending) return <ListSkeleton />

  const isClientNotFound = query.error instanceof ApiError && [400, 404].includes(query.error.status)

  if (query.isError && !query.data && !isClientNotFound) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />
        <main className="p-4">
          <ErrorState
            title="Pesanan gagal dimuat"
            error={query.error}
            retrying={query.isFetching}
            onRetry={() => query.refetch()}
          />
        </main>
      </div>
    )
  }

  if (query.isError || !query.data) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />
        <main className="p-6">
          <p className="text-stone-700">Pesanan tidak ditemukan.</p>
          <Link to="/cek-pesanan" className="mt-2 inline-block underline">
            Kembali ke pesanan saya
          </Link>
        </main>
      </div>
    )
  }

  const order = query.data
  const items = order.items ?? []
  const currentStep = STEPS.findIndex((step) => step.status === order.status)
  const isFinal = FINAL_STATUSES.has(order.status) && order.status !== 'COMPLETED'
  const banner = STATUS_BANNER[order.status]

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />

      <main className="mx-auto max-w-3xl px-4 py-6">
        <h1 className="text-2xl font-bold">Pesanan #{order.orderCode}</h1>
        <p className="mt-1 text-stone-600">
          {order.customerName} · Meja {order.tableId}
        </p>

        {banner && (
          <div aria-live="polite">
            <p className={`mt-4 rounded-lg p-3 font-semibold ${banner.className}`}>{banner.text}</p>
          </div>
        )}

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">Status Pesanan</h2>

            <ol className="mt-5 space-y-5">
              {STEPS.map((step, i) => {
                const completed = currentStep >= i
                return (
                  <li key={step.status} className={`flex gap-3 ${completed ? '' : 'opacity-40'}`}>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        completed ? 'bg-green-600 text-white' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {completed ? '✓' : i + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{step.title}</p>
                      <p className="text-sm text-stone-600">{step.text}</p>
                    </div>
                  </li>
                )
              })}
            </ol>

            {isFinal && (
              <div className="mt-5 rounded-lg bg-stone-100 p-3 text-sm text-stone-600">
                Status akhir: <strong>{STATUS_LABEL[order.status]}</strong>
              </div>
            )}
          </div>

          <div className="self-start rounded-xl bg-white p-5 shadow-sm">
            <h2 className="font-bold">Detail Pesanan</h2>

            <div className="mt-4 space-y-3">
              {items.length === 0 ? (
                <p className="text-sm text-stone-500">Detail menu belum tersedia.</p>
              ) : (
                items.map((item) => (
                  <div key={item.id ?? item.menuId} className="flex justify-between gap-4">
                    <div>
                      <p className="font-medium">{item.menuNameSnapshot}</p>
                      <p className="text-sm text-stone-500">
                        {item.qty} × {formatRupiah(item.unitPrice)}
                      </p>
                      {item.note && <p className="text-xs text-stone-500">Catatan: {item.note}</p>}
                    </div>
                    <span className="font-medium">{formatRupiah(item.subtotal)}</span>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 flex justify-between border-t pt-3 font-bold">
              <span>Total</span>
              <span>{formatRupiah(order.totalAmount)}</span>
            </div>

            <div className="mt-4 rounded-lg bg-[#f6e3c3] p-3 text-sm">
              <p className="font-semibold">Metode Pembayaran</p>
              <p className="mt-1 text-stone-700">{order.paymentMethod === 'QRIS' ? 'QRIS' : 'Cash'}</p>
            </div>

            {order.customerNote && (
              <div className="mt-3 rounded-lg bg-stone-100 p-3 text-sm">
                <p className="font-semibold">Catatan Pesanan</p>
                <p className="mt-1 text-stone-600">{order.customerNote}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}