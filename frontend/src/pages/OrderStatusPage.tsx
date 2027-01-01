import { useState } from 'react'
import { likeMenu, unlikeMenu } from '../api/menu'
import {useQuery, useQueryClient} from '@tanstack/react-query'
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

const STATUS_BANNER: Record<
    string,
    {
      title: string
      description: string
      cardClass: string
      iconClass: string
      titleClass: string
      descClass: string
    }
> = {
  COMPLETED: {
    title: 'Pesanan Sudah Selesai',
    description: 'Pesananmu sudah siap dan selesai. Selamat menikmati!',
    cardClass: 'border-emerald-200 bg-emerald-50/80',
    iconClass: 'bg-emerald-100 text-emerald-700',
    titleClass: 'text-emerald-950',
    descClass: 'text-emerald-800/80',
  },
  EXPIRED: {
    title: 'Pesanan Kedaluwarsa',
    description: 'Batas waktu pembayaran telah berakhir. Silakan buat pesanan baru.',
    cardClass: 'border-stone-200 bg-stone-100',
    iconClass: 'bg-stone-200 text-stone-600',
    titleClass: 'text-stone-900',
    descClass: 'text-stone-600',
  },
}

function StatusBannerIcon({ status }: { status: string }) {
  if (status === 'COMPLETED') {
    return (
        <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <path d="m9 11 3 3L22 4" />
        </svg>
    )
  }

  return (
      <svg
          className="h-5 w-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4" />
        <path d="M12 16h.01" />
      </svg>
  )
}

function OrderLikeSurvey({items}: { items: { menuId: string; menuNameSnapshot: string }[] }) {
  const queryClient = useQueryClient()
  const uniqueItems = Array.from(
      new Map(items.map((item) => [item.menuId, item])).values(),
  )

  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({})
  const [coolingMap, setCoolingMap] = useState<Record<string, boolean>>({})
  const [animatingMap, setAnimatingMap] = useState<Record<string, boolean>>({})
  const [feedbackError, setFeedbackError] = useState('')

  if (uniqueItems.length === 0) return null

  async function handleToggle(menuId: string) {
    if (coolingMap[menuId]) return

    setFeedbackError('')
    setCoolingMap((prev) => ({ ...prev, [menuId]: true }))
    setAnimatingMap((prev) => ({ ...prev, [menuId]: true }))

    const prevLiked = Boolean(likedMap[menuId])
    const nextLiked = !prevLiked
    setLikedMap((prev) => ({ ...prev, [menuId]: nextLiked }))

    try {
      const res = nextLiked
          ? await likeMenu(menuId)
          : await unlikeMenu(menuId)

      if (typeof res?.liked === 'boolean') {
        setLikedMap((prev) => ({ ...prev, [menuId]: res.liked! }))
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['products'] }),
        queryClient.invalidateQueries({ queryKey: ['menus'] }),
      ])
    } catch {
      setLikedMap((prev) => ({ ...prev, [menuId]: prevLiked }))
      setFeedbackError('Gagal mengirim penilaian. Pastikan sesi QR masih aktif.')
    } finally {
      window.setTimeout(() => {
        setAnimatingMap((prev) => {
          const next = { ...prev }
          delete next[menuId]
          return next
        })
        setCoolingMap((prev) => {
          const next = { ...prev }
          delete next[menuId]
          return next
        })
      }, 450)
    }
  }

  return (
      <section
          aria-labelledby="survey-heading"
          className="mt-6 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
      >
        <style>{`
        @keyframes heartPop {
          0% { transform: scale(1); }
          35% { transform: scale(1.38); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); }
        }
      `}</style>

        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
            <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
            >
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          </div>

          <div>
            <h2 id="survey-heading" className="text-sm font-bold text-stone-900">
              Apakah kamu menyukai pesananmu?
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Tekan ikon hati pada menu favoritmu agar pelanggan lain ikut tahu.
            </p>
          </div>
        </div>

        <ul className="mt-4 divide-y divide-stone-100 rounded-xl border border-stone-100 bg-stone-50/60">
          {uniqueItems.map((item) => {
            const isLiked = Boolean(likedMap[item.menuId])
            const isCooling = Boolean(coolingMap[item.menuId])
            const isAnimating = Boolean(animatingMap[item.menuId])

            return (
                <li
                    key={item.menuId}
                    className="flex items-center justify-between gap-3 px-3.5 py-3"
                >
                  <p className="min-w-0 truncate text-sm font-medium text-stone-800">
                    {item.menuNameSnapshot}
                  </p>

                  <button
                      type="button"
                      disabled={isCooling}
                      aria-pressed={isLiked}
                      aria-label={
                        isLiked
                            ? `Batal suka ${item.menuNameSnapshot}`
                            : `Suka ${item.menuNameSnapshot}`
                      }
                      onClick={() => handleToggle(item.menuId)}
                      className={`inline-flex w-28 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-75 ${
                          isLiked
                              ? 'border-rose-200 bg-rose-50 text-rose-600'
                              : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                      }`}
                  >
                    <svg
                        style={
                          isAnimating
                              ? { animation: 'heartPop 420ms cubic-bezier(0.22, 1, 0.36, 1)' }
                              : undefined
                        }
                        className="h-4 w-4 shrink-0"
                        viewBox="0 0 24 24"
                        fill={isLiked ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                    <span>{isLiked ? 'Disukai' : 'Suka'}</span>
                  </button>
                </li>
            )
          })}
        </ul>

        {feedbackError && (
            <p role="alert" className="mt-3 text-xs font-medium text-red-700">
              {feedbackError}
            </p>
        )}
      </section>
  )
}

export default function OrderStatusPage() {
  const { nomor = '' } = useParams()

  const query = useQuery({
    queryKey: ['order', nomor],
    queryFn: () => fetchOrder(nomor),
    enabled: Boolean(nomor),
    retry: false,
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
            <div
                aria-live="polite"
                className={`mt-4 flex items-start gap-3.5 rounded-2xl border p-4 shadow-xs ${banner.cardClass}`}
            >
              <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${banner.iconClass}`}
              >
                <StatusBannerIcon status={order.status} />
              </div>

              <div className="min-w-0 flex-1">
                <p className={`text-sm font-bold leading-tight ${banner.titleClass}`}>
                  {banner.title}
                </p>
                <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${banner.descClass}`}>
                  {banner.description}
                </p>
              </div>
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

        <div className="mt-6 grid gap-6 md:grid-cols-1">
          {order.status === 'COMPLETED' && <OrderLikeSurvey items={items} />}
        </div>
      </main>
    </div>
  )
}