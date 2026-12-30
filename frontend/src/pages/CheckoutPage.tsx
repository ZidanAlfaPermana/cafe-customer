
import { useMutation, useQuery } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'

import { createOrder, fetchCafeConfig } from '../api/order'
import { useCart } from '../cart/useCart'
import { formatRupiah } from '../lib/format'
import { getTableCode } from '../lib/table'
import { addMyOrder } from '../lib/myOrders'
import type { CafeConfig } from '../types/config'
import Header from '../components/Header'

const schema = z.object({
  customerName: z.string().trim().min(2, 'Nama minimal 2 huruf').max(30, 'Nama maksimal 30 huruf'),
  pickupMethod: z.enum(['PICK_UP', 'DELIVER_TO_TABLE']),
  note: z.string().max(100, 'Catatan maksimal 100 huruf'),
})

type FormValues = z.infer<typeof schema>

const methods = {
  PICK_UP: { title: 'Pick Up Yourself', text: 'Collect at counter' },
  DELIVER_TO_TABLE: { title: 'Deliver to Table', text: "We'll bring it to you" },
}

const card = 'rounded-xl border border-stone-200 bg-[#fcfaf6] p-5'
const field = 'mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 outline-none focus:border-amber-800 focus:ring-1 focus:ring-amber-800'

export default function CheckoutPage() {
  const query = useQuery({
    queryKey: ['config'],
    queryFn: fetchCafeConfig,
  })

  if (query.isPending) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />
        <p className="p-6 text-stone-600">Memuat checkout...</p>
      </div>
    )
  }

  if (query.isError) {
    return (
      <div className="min-h-screen bg-[#f8f3eb]">
        <Header />
        <div className="p-6">
          <p className="text-stone-700">Checkout gagal dimuat.</p>
          <button onClick={() => query.refetch()} className="mt-2 text-amber-900 underline">
            Coba lagi
          </button>
        </div>
      </div>
    )
  }

  return <CheckoutForm config={query.data} />
}

function CheckoutForm({ config }: { config: CafeConfig }) {
  const { items, subtotal, clear } = useCart()
  const navigate = useNavigate()
  const tableCode = getTableCode()

  const mutation = useMutation({ mutationFn: createOrder })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: '',
      pickupMethod: config.pickupMethods[0],
      note: '',
    },
  })

  if (!items.length && !mutation.isSuccess) {
    return <Navigate to="/keranjang" replace />
  }

  const singleMethod = config.pickupMethods.length === 1

  function onSubmit(values: FormValues) {
    mutation.mutate(
      {
        tableCode,
        customerName: values.customerName,
        pickupMethod: values.pickupMethod,
        note: values.note.trim() || undefined,
        items: items.map(({ productId, quantity, note }) => ({
          productId,
          quantity,
          note,
        })),
      },
      {
        onSuccess: (order) => {
        addMyOrder(order.orderNumber)
        clear()
        navigate(`/pesanan/${order.orderNumber}/berhasil`)
      },
      },
    )
  }

  return (
    <div className="min-h-screen bg-[#f8f3eb] text-stone-900">
      <Header />

      <main className="mx-auto max-w-5xl px-6 py-8">
        <Link
          to="/keranjang"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-900"
        >
          ← Back
        </Link>

        <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-7 grid gap-6 md:grid-cols-2">

          {/* Customer Information */}
          <div className={card}>
            <label htmlFor="customerName" className="font-bold">
              Nama Pemesan
            </label>

            <input
              id="customerName"
              {...register('customerName')}
              className={field}
              placeholder="Masukkan nama..."
            />

            {errors.customerName && (
              <p className="mt-1 text-sm text-red-700">
                {errors.customerName.message}
              </p>
            )}

            {/* Table */}
            <div className="mt-6 rounded-lg border border-stone-200 bg-white p-4">
              <p className="text-sm text-stone-500">Nomor Meja</p>
              <p className="mt-1 text-lg font-bold">
                Meja {tableCode}
              </p>
            </div>

            {/* Pickup Method */}
            <h2 className="mt-6 font-bold">Pickup Method</h2>

            {config.pickupMethods.map((method) => (
              <label
                key={method}
                className={`mt-3 flex gap-3 rounded-lg border p-4 ${
                  singleMethod
                    ? 'border-amber-800 bg-[#f7eee3]'
                    : 'border-stone-200 bg-white'
                }`}
              >
                {!singleMethod && (
                  <input
                    type="radio"
                    value={method}
                    {...register('pickupMethod')}
                    className="mt-1 accent-amber-900"
                  />
                )}

                {singleMethod && (
                  <span className="mt-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-amber-800">
                    <span className="h-2 w-2 rounded-full bg-amber-800" />
                  </span>
                )}

                <span>
                  <span className="block font-semibold">
                    {methods[method].title}
                  </span>
                  <span className="mt-1 block text-sm text-stone-600">
                    {methods[method].text}
                  </span>
                </span>
              </label>
            ))}

            {singleMethod && (
              <p className="mt-2 text-xs text-stone-500">
                Pickup method is determined by the cafe.
              </p>
            )}

            {/* Note */}
            <label htmlFor="note" className="mt-6 block font-bold">
              Order Note{' '}
              <span className="font-normal text-stone-500">(Optional)</span>
            </label>

            <input
              id="note"
              {...register('note')}
              className={field}
              placeholder="e.g. No onions..."
            />

            {errors.note && (
              <p className="mt-1 text-sm text-red-700">
                {errors.note.message}
              </p>
            )}
          </div>

          {/* Order Summary */}
          <div className={`${card} self-start`}>
            <h2 className="text-lg font-bold">Order Summary</h2>

            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-4 text-sm">
                  <span className="text-stone-700">
                    {item.name} × {item.quantity}
                  </span>
                  <span className="font-medium">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between border-t border-stone-200 pt-4 font-bold">
              <span>Total</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>

            {mutation.isError && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {mutation.error.message}
              </p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending}
              className="mt-5 w-full rounded-lg bg-[#603a1f] py-3.5 font-semibold text-white hover:bg-[#4d2e18] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? 'Mengirim...' : 'Place Order →'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}