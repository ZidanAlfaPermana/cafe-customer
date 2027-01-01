import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import Header from '../components/Header'
import ErrorState from '../staff/components/ErrorState'
import RouteErrorPage from './RouteErrorPage'

export default function OrderPlacedPage() {
    const { nomor = '' } = useParams()

    const orderQuery = useQuery({
        queryKey: ['order', nomor],
        queryFn: () => api<{ id: string }>(`/orders/${encodeURIComponent(nomor)}`),
        enabled: Boolean(nomor.trim()),
        retry: false,
    })

    if (!nomor.trim()) {
        return <RouteErrorPage />
    }

    if (orderQuery.isPending) {
        return (
            <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
                <Header />
                <main className="flex min-h-[70vh] flex-col items-center justify-center px-4">
                    <svg
                        className="h-7 w-7 animate-spin text-[#603a1f]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="9" className="opacity-25" />
                        <path d="M21 12a9 9 0 0 0-9-9" strokeLinecap="round" />
                    </svg>
                    <p className="mt-3 text-sm font-medium text-stone-600">
                        Memeriksa data pesanan...
                    </p>
                </main>
            </div>
        )
    }

    if (orderQuery.isError) {
        const isNotFound =
            orderQuery.error instanceof ApiError &&
            [400, 404].includes(orderQuery.error.status)

        if (isNotFound) {
            return <RouteErrorPage />
        }

        return (
            <ErrorState
                fullScreen
                title="Pesanan gagal dimuat"
                retrying={orderQuery.isFetching}
                onRetry={() => orderQuery.refetch()}
            />
        )
    }

    return (
        <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
            <style>{`
      @keyframes checkPop {
        0% {
          opacity: 0;
          transform: scale(0.45);
        }
        60% {
          opacity: 1;
          transform: scale(1.14);
        }
        82% {
          transform: scale(0.96);
        }
        100% {
          opacity: 1;
          transform: scale(1);
        }
      }

      @keyframes checkDraw {
        0% {
          stroke-dashoffset: 30;
        }
        100% {
          stroke-dashoffset: 0;
        }
      }

      @keyframes checkRing {
        0% {
          opacity: 0.55;
          transform: scale(0.9);
        }
        100% {
          opacity: 0;
          transform: scale(1.65);
        }
      }

      @keyframes contentRise {
        0% {
          opacity: 0;
          transform: translateY(10px);
        }
        100% {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `}</style>

            <Header />

            <main className="flex min-h-[calc(100vh-72px)] items-center justify-center px-4 py-10">
                <div className="w-full max-w-md rounded-3xl border border-stone-200/80 bg-white p-7 text-center shadow-sm sm:p-9">
                    <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
          <span
              aria-hidden="true"
              style={{ animation: 'checkRing 900ms ease-out 180ms both' }}
              className="absolute inset-0 rounded-full bg-emerald-400/50"
          />

                        <div
                            style={{ animation: 'checkPop 650ms cubic-bezier(0.22, 1, 0.36, 1) both' }}
                            className="relative flex h-20 w-20 items-center justify-center rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-600/25"
                        >
                            <svg
                                className="h-10 w-10"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path
                                    d="M20 6 9 17l-5-5"
                                    style={{
                                        strokeDasharray: 30,
                                        strokeDashoffset: 30,
                                        animation: 'checkDraw 420ms ease-out 300ms forwards',
                                    }}
                                />
                            </svg>
                        </div>
                    </div>

                    <div style={{ animation: 'contentRise 500ms ease-out 220ms both' }}>
                        <h1 className="mt-5 text-2xl font-bold tracking-tight text-stone-900">
                            Pesanan telah dibuat!
                        </h1>

                        <div className="mx-auto mt-4 inline-flex items-center gap-2 rounded-xl border border-[#e7cfa8] bg-[#fbe0c3]/60 px-4 py-2">
            <span className="text-xs font-medium uppercase tracking-wider text-stone-600">
              No. Pesanan
            </span>
                            <span className="text-lg font-bold text-[#3b2a20]">
              #{nomor}
            </span>
                        </div>

                        <p className="mx-auto mt-4 max-w-xs text-sm leading-relaxed text-stone-500">
                            Pesanan Anda sudah masuk dan sedang diteruskan ke pihak kafe.
                            Mohon ditunggu ya.
                        </p>

                        <div className="mt-7 flex flex-col gap-2.5">
                            <Link
                                to={`/pesanan/${nomor}`}
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#603a1f] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4b2d18]"
                            >
                                <svg
                                    className="h-4 w-4"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    aria-hidden="true"
                                >
                                    <circle cx="12" cy="12" r="10" />
                                    <polyline points="12 6 12 12 16 14" />
                                </svg>
                                <span>Track Order</span>
                            </Link>

                            <Link
                                to="/menu"
                                className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50"
                            >
                                Kembali ke Menu
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}