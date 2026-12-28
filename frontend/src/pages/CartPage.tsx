import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../cart/useCart'
import { formatRupiah } from '../lib/format'

export default function CartPage() {
  const { items, subtotal, setQuantity, removeItem } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
        {/* Header */}
        <header className="border-b border-stone-200 bg-[#fbf8f2]">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
            <Link to="/menu" className="flex items-center gap-2">
              <span className="text-xl">🍃</span>
              <span className="text-lg font-bold tracking-tight">
                Orderly
              </span>
            </Link>

            <div className="flex items-center gap-5 text-sm">
              <div className="flex items-center gap-1.5 text-stone-700">
                <span>🪑</span>
                <span className="font-medium">Table 12</span>
              </div>

              <Link
                to="/cart"
                className="flex items-center gap-1.5 font-medium"
              >
                🛒 Cart
              </Link>
            </div>
          </div>
        </header>

        {/* Empty Cart */}
        <main className="mx-auto max-w-5xl px-6 py-10">
          <h1 className="text-3xl font-bold text-stone-900">
            Your Cart
          </h1>

          <div className="mt-8 rounded-xl bg-[#fcfaf6] p-10 text-center">
            <div className="text-5xl">🛒</div>

            <h2 className="mt-4 text-xl font-bold">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Belum ada menu yang ditambahkan ke keranjang.
            </p>

            <Link
              to="/menu"
              className="mt-6 inline-block rounded-lg bg-[#603a1f] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4d2e18]"
            >
              Lihat Menu →
            </Link>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">

      {/* ================= HEADER ================= */}
      <header className="border-b border-stone-200 bg-[#fbf8f2]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

          {/* Logo */}
          <Link
            to="/menu"
            className="flex items-center gap-2"
          >
            <span className="text-xl">🍃</span>

            <span className="text-lg font-bold tracking-tight">
              Orderly
            </span>
          </Link>

          {/* Right Header */}
          <div className="flex items-center gap-5 text-sm">

            {/* Table */}
            <div className="flex items-center gap-1.5 text-stone-700">
              <span>🪑</span>
              <span className="font-medium">
                Table 12
              </span>
            </div>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex items-center gap-1.5 font-medium"
            >
              <span className="text-lg">🛒</span>
              <span>Cart</span>

              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {items.length}
              </span>
            </Link>

          </div>
        </div>
      </header>


      {/* ================= MAIN ================= */}
      <main className="mx-auto max-w-5xl px-6 py-8">

        {/* Page Title */}
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Your Cart
        </h1>


        {/* ================= CART ITEMS ================= */}
        <div className="mt-7 overflow-hidden rounded-xl bg-[#fcfaf6]">

          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-wrap items-center gap-3 border-b border-stone-200 px-4 py-4 last:border-b-0 sm:flex-nowrap"
            >

              {/* Product Image */}
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-2xl">
                    🍽️
                  </div>
                )}
              </div>


              {/* Product Info */}
              <div className="min-w-[calc(100%-6rem)] flex-1 sm:min-w-0">

                <p className="font-semibold text-stone-900">
                  {item.name}
                </p>

                <p className="mt-1 text-sm text-stone-600">
                  {formatRupiah(item.price)}
                </p>

                {item.note && (
                  <p className="mt-1 truncate text-xs italic text-stone-500">
                    {item.note}
                  </p>
                )}

              </div>


              {/* Quantity */}
              <div className="ml-auto flex shrink-0 items-center gap-3">

                {/* Minus */}
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(
                      item.productId,
                      item.quantity - 1
                    )
                  }
                  disabled={item.quantity <= 1}
                  aria-label={`Kurangi ${item.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eee5d8] text-lg text-stone-800 transition hover:bg-[#e3d8c9] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                {/* Quantity */}
                <span className="w-5 text-center text-sm font-semibold">
                  {item.quantity}
                </span>

                {/* Plus */}
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(
                      item.productId,
                      item.quantity + 1
                    )
                  }
                  aria-label={`Tambah ${item.name}`}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eee5d8] text-lg text-stone-800 transition hover:bg-[#e3d8c9]"
                >
                  +
                </button>

              </div>


              {/* Delete */}
              <button
                type="button"
                onClick={() =>
                  removeItem(item.productId)
                }
                aria-label={`Hapus ${item.name}`}
                className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center text-stone-500 transition hover:text-red-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 6h18"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 6V4h8v2"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 6l-1 15H6L5 6"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M10 11v6M14 11v6"
                  />
                </svg>
              </button>

            </div>
          ))}

        </div>


        {/* ================= SUMMARY ================= */}
        <div className="mt-6 flex items-center justify-between border-t border-stone-300 pt-5">

          <span className="text-sm font-semibold text-stone-800">
            Subtotal
          </span>

          <span className="text-base font-bold text-stone-900">
            {formatRupiah(subtotal)}
          </span>

        </div>


        {/* ================= CHECKOUT ================= */}
        <button
          type="button"
          onClick={() => navigate('/checkout')}
          className="mt-5 w-full rounded-lg bg-[#603a1f] py-3.5 text-sm font-semibold text-white transition hover:bg-[#4d2e18] active:scale-[0.99]"
        >
          Continue to Checkout →
        </button>

      </main>
    </div>
  )
}