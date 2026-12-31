
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'

export default function OrderPlacedPage() {
  const { nomor } = useParams()

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />

      <main className="px-4 py-12 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-600 text-4xl text-white">
          ✓
        </div>

        <h1 className="mt-4 text-2xl font-bold">
          Pesanan telah dibuat!
        </h1>

        <p className="mx-auto mt-3 w-fit rounded-lg bg-[#f6e3c3] px-4 py-2 text-xl font-bold">
          #{nomor}
        </p>

        <p className="mt-4 text-stone-600">
         Pesanan Anda sudah masuk dan sedang diteruskan ke pihak kafe.
          Mohon ditunggu ya!
        </p>

        <Link
          to={`/pesanan/${nomor}`}
          className="mt-6 inline-block rounded-lg bg-[#603a1f] px-8 py-3 font-semibold text-white transition hover:bg-[#4d2f19]"
        >
          Track Order
        </Link>
      </main>
    </div>
  )
}