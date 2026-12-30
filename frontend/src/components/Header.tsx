import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import { getTableCode } from '../lib/table'

export default function Header({ children }: { children?: ReactNode }) {
  const { totalQuantity } = useCart()

  return (
    <header className="border-b border-stone-200 bg-[#fbf8f2]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/menu" className="text-lg font-bold">🍃 Orderly</Link>

        {children && <div className="order-last w-full sm:order-none sm:w-72">{children}</div>}

        <div className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
          <Link to="/cek-pesanan" className="flex h-9 items-center whitespace-nowrap rounded-full bg-[#eee5d8] px-3">
            Pesanan
          </Link>
          <span className="flex h-9 items-center whitespace-nowrap rounded-full bg-[#eee5d8] px-3">
            Meja {getTableCode()}
          </span>
          <Link to="/keranjang" aria-label={`Keranjang, ${totalQuantity} item`} className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#603a1f] text-base">
            🛒
            {totalQuantity > 0 && (
              <span className="absolute -right-1 -top-1 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}