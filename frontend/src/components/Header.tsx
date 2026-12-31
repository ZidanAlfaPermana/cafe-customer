
import type { ReactNode } from 'react'
import { Armchair, Leaf, ReceiptText, ShoppingCart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import { getTableCode } from '../lib/table'

export default function Header({ children }: { children?: ReactNode }) {
  const { totalQuantity } = useCart()

  return (
    <header className="border-b border-stone-200 bg-[#fbf8f2]">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/menu" className="flex items-center gap-1 text-lg font-bold text-stone-900">
          <Leaf className="h-5 w-5" />
          Orderly
        </Link>

        {children && (
          <div className="order-last w-full sm:order-none sm:w-72">{children}</div>
        )}

        <div className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
          <Link
            to="/cek-pesanan"
            className="flex h-9 items-center whitespace-nowrap rounded-full bg-[#eee5d8] px-3 transition hover:bg-[#e5d8c8]"
          >
            <ReceiptText className="mr-1 h-4 w-4" />
            Pesanan
          </Link>

          <span className="flex h-9 items-center whitespace-nowrap rounded-full bg-[#eee5d8] px-3">
            <Armchair className="mr-1 h-4 w-4" />
            Meja {getTableCode()}
          </span>

          <Link
            to="/keranjang"
            aria-label={`Keranjang, ${totalQuantity} item`}
            className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#603a1f] transition hover:bg-[#4d2f19]"
          >
            <ShoppingCart className="h-4 w-4 text-white" />
            {totalQuantity > 0 && (
              <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-600 px-1 text-center text-[10px] font-bold leading-4 text-white">
                {totalQuantity}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
