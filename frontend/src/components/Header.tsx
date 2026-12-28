import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import {getTableCode} from '../lib/table'

export default function Header({ children }: { children?: ReactNode }) {
  const { totalQuantity } = useCart()

  return (
    <header className="border-b border-stone-200 bg-[#fbf8f2]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/menu" className="text-lg font-bold">🍃 Orderly</Link>

        {children && <div className="order-last w-full sm:order-none sm:w-72">{children}</div>}

        <div className="flex items-center gap-4 text-sm font-medium">
          <span>{getTableCode()}</span>
          <Link to="/keranjang" aria-label={`Keranjang, ${totalQuantity} item`} className="relative text-lg">
            🛒
            {totalQuantity > 0 && (
              <span className="absolute -right-3 -top-2 rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}