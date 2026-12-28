import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fetchProduct } from '../api/menu'
import { useCart } from '../cart/useCart'
import { formatRupiah } from '../lib/format'
import Header from '../components/Header'

export default function ProductDetailPage() {
  const { id } = useParams()
  const productId = Number(id)
  const navigate = useNavigate()
  const { addItem } = useCart()

  const [quantity, setQuantity] = useState(1)
  const [note, setNote] = useState('')

  const query = useQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProduct(productId),
    retry: false,
  })

  if (query.isPending) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />
        <p className="p-6 text-stone-600">Memuat produk...</p>
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />

        <div className="mx-auto max-w-6xl px-6 py-8">
          <p className="text-stone-700">
            Produk tidak ditemukan.
          </p>

          <Link
            to="/menu"
            className="mt-3 inline-block text-amber-900 underline"
          >
            Kembali ke menu
          </Link>
        </div>
      </div>
    )
  }

  const product = query.data

  function handleAdd() {
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      quantity,
      note: note.trim() || undefined,
    })

    navigate('/menu')
  }

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">

      {/* ================= HEADER ================= */}
      <Header />

      {/* ================= MAIN ================= */}
      <main className="mx-auto max-w-6xl px-6 py-8">

        {/* Back */}
        <Link
          to="/menu"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-600 transition hover:text-stone-900"
        >
          ← Back
        </Link>

        {/* ================= PRODUCT DETAIL ================= */}
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start">

          {/* ================= IMAGE ================= */}
          <div className="overflow-hidden rounded-xl bg-[#e8ded0]">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="aspect-square w-full object-cover"
            />
          </div>

          {/* ================= PRODUCT INFO ================= */}
          <div className="flex flex-col">

            {/* Product Name */}
            <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
              {product.name}
            </h1>

            {/* Price */}
            <p className="mt-1 text-2xl font-bold text-stone-900">
              {formatRupiah(product.price)}
            </p>

            {/* Description */}
            <p className="mt-5 max-w-xl text-sm leading-6 text-stone-600">
              {product.description}
            </p>

            {!product.isAvailable ? (

              /* ================= UNAVAILABLE ================= */
              <div className="mt-8">
                <p className="rounded-lg bg-red-50 px-4 py-3 font-semibold text-red-700">
                  Produk ini sedang habis.
                </p>
              </div>

            ) : (

              /* ================= AVAILABLE ================= */
              <>

                {/* Quantity */}
                <div className="mt-8">

                  <p className="mb-3 text-sm font-semibold text-stone-800">
                    Quantity
                  </p>

                  <div className="flex items-center gap-4">

                    {/* Minus */}
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.max(1, q - 1))
                      }
                      disabled={quantity <= 1}
                      aria-label="Kurangi jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eee5d8] text-lg text-stone-800 transition hover:bg-[#e3d8c9] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>

                    {/* Quantity */}
                    <span className="w-6 text-center text-sm font-semibold">
                      {quantity}
                    </span>

                    {/* Plus */}
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => q + 1)
                      }
                      aria-label="Tambah jumlah"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eee5d8] text-lg text-stone-800 transition hover:bg-[#e3d8c9]"
                    >
                      +
                    </button>

                  </div>
                </div>

                {/* Special Request */}
                <div className="mt-7">

                  <label
                    htmlFor="note"
                    className="mb-2 block text-sm font-medium text-stone-800"
                  >
                    Special Request
                    <span className="font-normal text-stone-500">
                      {' '}
                      (Optional)
                    </span>
                  </label>

                  <input
                    id="note"
                    value={note}
                    maxLength={100}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Less sugar..."
                    className="w-full rounded-lg border border-stone-200 bg-[#fcfaf6] px-4 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-amber-800 focus:ring-1 focus:ring-amber-800"
                  />

                </div>

                {/* Add To Cart */}
                <button
                  type="button"
                  onClick={handleAdd}
                  className="mt-7 w-full rounded-lg bg-[#603a1f] py-3.5 text-sm font-semibold text-white transition hover:bg-[#4d2e18] active:scale-[0.99]"
                >
                  Add to Cart —{' '}
                  {formatRupiah(product.price * quantity)}
                </button>

              </>
            )}

          </div>
        </div>
      </main>
    </div>
  )
}