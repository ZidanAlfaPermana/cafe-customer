import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { createOrder } from '../api/order'
import { useCart } from '../cart/useCart'
import { formatRupiah } from '../lib/format'
import { getTableId, getTableCode } from '../lib/table'
import { addMyOrder } from '../lib/myOrders'
import Header from '../components/Header'
import { useEffect } from 'react'

const schema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, 'Nama minimal 2 huruf')
    .max(30, 'Nama maksimal 30 huruf'),

  customerNote: z
    .string()
    .max(100, 'Catatan maksimal 100 huruf'),

  paymentMethod: z.enum(['CASH', 'QRIS']),
})

type FormValues = z.infer<typeof schema>

const card = 'rounded-xl border border-stone-200 bg-[#fcfaf6] p-5'

const field =
  'mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 outline-none focus:border-amber-800 focus:ring-1 focus:ring-amber-800'

export default function CheckoutPage() {
  const { items, subtotal , clear } = useCart()
  const navigate = useNavigate()

  const tableId = getTableId()
  const tableCode = getTableCode()

  const mutation = useMutation({
    mutationFn: createOrder,
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      customerName: '',
      customerNote: '',
      paymentMethod: 'CASH',
    },
  })

  useEffect(() => {
    if (!tableId && !items.length) {
      navigate('/menu', { replace: true })
    }
  }, [tableId, items.length, navigate])

  if (!items.length && !mutation.isSuccess) {
    return <Navigate to="/keranjang" replace />
  }

  function onSubmit(values: FormValues) {
    if (!tableId) {
      return
    }

    mutation.mutate(
      {
        tableId,

        idempotencyKey: crypto.randomUUID(),

        customerName: values.customerName,

        customerNote: values.customerNote.trim() || undefined,

        paymentMethod: values.paymentMethod,

        items: items.map(({ productId, quantity, note }) => ({
          menuId: productId,
          qty: quantity,
          note,
        })),
      },
      {
          onSuccess: (order) => {
          addMyOrder(order.id)
          clear()
          navigate(`/pesanan/${order.id}/berhasil`)
        }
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

        <h1 className="text-3xl font-bold tracking-tight">
          Checkout
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-7 grid gap-6 md:grid-cols-2"
        >
          {/* Customer Information */}
          <div className={card}>
            <h2 className="text-lg font-bold">
              Informasi Pemesan
            </h2>

            {/* Nama */}
            <label
              htmlFor="customerName"
              className="mt-5 block font-bold"
            >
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
              <p className="text-sm text-stone-500">
                Nomor Meja
              </p>

              <p className="mt-1 text-lg font-bold">
                Meja {tableCode}
              </p>
            </div>

            {/* Payment */}
            <h2 className="mt-6 font-bold">
              Metode Pembayaran
            </h2>

            <label className="mt-3 flex cursor-pointer gap-3 rounded-lg border border-stone-200 bg-white p-4">
              <input
                type="radio"
                value="CASH"
                {...register('paymentMethod')}
                className="mt-1 accent-amber-900"
              />

              <span>
                <span className="block font-semibold">
                  Cash
                </span>

                <span className="mt-1 block text-sm text-stone-600">
                  Bayar secara tunai
                </span>
              </span>
            </label>

            <label className="mt-3 flex cursor-pointer gap-3 rounded-lg border border-stone-200 bg-white p-4">
              <input
                type="radio"
                value="QRIS"
                {...register('paymentMethod')}
                className="mt-1 accent-amber-900"
              />

              <span>
                <span className="block font-semibold">
                  QRIS
                </span>

                <span className="mt-1 block text-sm text-stone-600">
                  Bayar menggunakan QRIS
                </span>
              </span>
            </label>

            {/* Note */}
            <label
              htmlFor="customerNote"
              className="mt-6 block font-bold"
            >
              Catatan Pesanan{' '}
              <span className="font-normal text-stone-500">
                (Optional)
              </span>
            </label>

            <textarea
              id="customerNote"
              {...register('customerNote')}
              className={`${field} min-h-24 resize-none`}
              placeholder="Contoh: tidak pedas, tanpa es..."
            />

            {errors.customerNote && (
              <p className="mt-1 text-sm text-red-700">
                {errors.customerNote.message}
              </p>
            )}
          </div>

          {/* Order Summary */}
          <div className={`${card} self-start`}>
            <h2 className="text-lg font-bold">
              Ringkasan Pesanan
            </h2>

            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between gap-4 text-sm"
                >
                  <span className="text-stone-700">
                    {item.name} × {item.quantity}
                  </span>

                  <span className="font-medium">
                    {formatRupiah(
                      item.price * item.quantity,
                    )}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-between border-t border-stone-200 pt-4 font-bold">
              <span>Total</span>

              <span>
                {formatRupiah(subtotal)}
              </span>
            </div>

            {mutation.isError && (
              <p
                role="alert"
                className="mt-2 text-sm text-red-700"
              >
                {mutation.error instanceof Error
                  ? mutation.error.message
                  : 'Pesanan gagal dibuat.'}
              </p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending || !tableId}
              className="mt-5 w-full rounded-lg bg-[#603a1f] py-3.5 font-semibold text-white hover:bg-[#4d2e18] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending
                ? 'Mengirim...'
                : 'Pesan Sekarang →'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}