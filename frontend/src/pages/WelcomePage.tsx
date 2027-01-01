import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Armchair, ArrowRight, Leaf } from 'lucide-react'
import { api, ApiError } from '../api/client'
import { setTable } from '../lib/table'
import { products } from '../mocks/menu'
import ErrorState from '../staff/components/ErrorState'

export default function WelcomePage() {
  const { tableCode = '' } = useParams()

  const meja = useQuery({
    queryKey: ['table', tableCode],
    queryFn: () =>
      api<{ name: string; is_active: boolean }>(
        `/tables/${tableCode}`,
      ),
    retry: false,
    enabled: !!tableCode,
  })

  if (meja.isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f3eb] px-6 text-stone-900">
        <p className="text-base font-medium">
          Memeriksa meja...
        </p>
      </main>
    )
  }

  if (
  meja.isError &&
  !meja.data &&
  !(
    meja.error instanceof ApiError &&
    [400, 404].includes(
      meja.error.status,
    )
  )
) {
  return (
    <ErrorState
        fullScreen={true}
      title="Meja gagal dimuat"
      error={meja.error}
      retrying={meja.isFetching}
      onRetry={() => meja.refetch()}
    />
  )
}

  if (!meja.data?.is_active) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f8f3eb] px-6 text-stone-900">
        <div className="rounded-2xl bg-white p-6 text-center shadow-sm">
          <p className="text-base font-medium">
            QR meja tidak valid. Silakan scan ulang.
          </p>
        </div>
      </main>
    )
  }

  

  return (
    <main className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col md:flex-row">
        {/* Gambar */}
        <div className="relative flex w-full items-center justify-center px-5 pt-6 md:order-2 md:w-1/2 md:px-10 md:py-10">
          <div className="relative w-full max-w-md overflow-hidden rounded-[2rem] shadow-xl">
            <img
              src={
                products[0]?.imageUrl ??
                '/icon-192.png'
              }
              alt="Menu kafe"
              className="aspect-[4/3] w-full object-cover sm:aspect-square"
            />

            {/* Overlay gambar */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-5">
              <p className="text-sm font-medium text-white/90">
                Nikmati makanan dan minuman favorit Anda
              </p>

              <p className="mt-1 text-xl font-bold text-white">
                Temukan Kenyamanan di Setiap Tegukan
              </p>
            </div>
          </div>
        </div>

        {/* Konten */}
        <div className="flex flex-1 flex-col justify-center px-6 pb-10 pt-8 sm:px-10 md:order-1 md:px-12 lg:px-16">
          {/* Brand */}
          <div className="mb-8">
            <div className="mb-3 flex items-center gap-2">
              <Leaf
                size={26}
                strokeWidth={2}
                className="text-[#603a1f]"
              />

              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Orderly
              </h1>
            </div>

            <p className="text-sm font-medium text-stone-500 sm:text-base">
              Sistem Pemesanan Kafe melalui QR Code
            </p>
          </div>

          {/* Meja */}
          <div className="mb-7 w-fit rounded-2xl bg-[#f6e3c3] px-5 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-stone-600">
              Meja Anda
            </p>

            <p className="mt-1 flex items-center gap-2 text-xl font-bold text-[#603a1f]">
              <Armchair
                size={22}
                strokeWidth={2}
              />

              {meja.data.name}
            </p>
          </div>

          {/* Sambutan */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem]">
              Selamat datang
              <br />
              di kafe kami!
            </h2>

            <p className="mt-3 max-w-md text-base leading-relaxed text-stone-500 sm:text-lg">
              Lihat menu kami, pilih makanan dan
              minuman favorit Anda, lalu pesan
              langsung dari meja.
            </p>
          </div>

          {/* Tombol */}
          <Link
            to="/menu"
            onClick={() =>
              setTable(tableCode, meja.data.name)
            }
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#603a1f] px-6 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-[#4d2f19] active:scale-[0.98] sm:w-fit sm:min-w-52"
          >
            Mulai Memesan

            <ArrowRight
              size={20}
              strokeWidth={2}
            />
          </Link>

          {/* Teks kecil */}
          <p className="mt-5 text-xs text-stone-400">
            Scan • Pesan • Nikmati
          </p>
        </div>
      </div>
    </main>
  )
}