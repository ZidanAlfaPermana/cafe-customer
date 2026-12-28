import { Link, useParams } from 'react-router-dom'
import { setTableCode } from '../lib/table'
import { products } from '../mocks/menu'

export default function WelcomePage() {
  const { tableCode = '' } = useParams()

  if (!/^\d{1,3}$/.test(tableCode)) {
    return <p className="p-6">QR meja tidak valid. Silakan scan ulang.</p>
  }

  return (
    <main className="grid min-h-screen bg-[#f8f3eb] text-stone-900 md:grid-cols-2">
      <div className="flex flex-col justify-center gap-4 p-8">
        <h1 className="text-4xl font-bold">🍃 Orderly</h1>
        <p>Cafe QR Ordering System</p>
        <p className="w-fit rounded-lg bg-[#f6e3c3] px-5 py-3 text-lg font-bold">🪑 Table {tableCode}</p>
        <div>
          <p className="text-lg font-bold">Welcome to our cafe!</p>
          <p className="text-sm">Scan. Order. Enjoy.</p>
        </div>
        <Link
          to="/menu"
          onClick={() => setTableCode(tableCode)}
          className="w-fit rounded-lg bg-[#603a1f] px-8 py-3 font-semibold text-white"
        >
          Start Ordering →
        </Link>
      </div>
      <img src={products[0]?.imageUrl} alt="" className="h-64 w-full object-cover md:h-full" />
    </main>
  )
}