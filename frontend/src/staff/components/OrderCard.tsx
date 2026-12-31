import type { Order, OrderStatus } from '../../types/order'
import { formatRupiah } from '../../lib/format'
import {
  UserRound,
  Armchair
} from 'lucide-react'

interface OrderCardProps {
  order: Order
  onChange: (status: OrderStatus) => void
}

/*const labels: Record<OrderStatus, string> = {
  WAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Pembayaran Diterima',
  PREPARING: 'Pesanan Diproses',
  COMPLETED: 'Pesanan Selesai',
  EXPIRED: 'Kedaluwarsa',
  CANCELED: 'Dibatalkan',
}*/

export default function OrderCard({
  order,
  onChange,
}: OrderCardProps) {
  const canConfirmPayment =
    order.status === 'WAITING_PAYMENT'

  const canCancel =
    order.status === 'WAITING_PAYMENT'

  const canPrepare =
    order.status === 'PAID'

  const canComplete =
    order.status === 'PREPARING'

  const items = order.items ?? []

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">
          #{order.orderCode}
        </h2>

        <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
          <Armchair size={16} strokeWidth={2} />
          {order.table?.name ?? order.tableId}
        </p>

        <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
          <UserRound size={16} strokeWidth={2} />
          {order.customerName}
        </p>
      </div>

      {/* Items */}
      <div className="mt-5 space-y-3 border-t border-stone-200 pt-4">
        {items.length === 0 ? (
          <p className="text-sm text-stone-500">
            Detail menu belum tersedia.
          </p>
        ) : (
          items.map((item) => (
            <div
              key={item.id ?? item.menuId}
              className="flex items-start justify-between gap-4"
            >
              <div>
                <p className="font-medium">
                  {item.menuNameSnapshot} × {item.qty}
                </p>

                {item.note && (
                  <p className="mt-1 text-xs text-stone-500">
                    Catatan item: {item.note}
                  </p>
                )}
              </div>

              <p className="text-sm font-medium text-stone-700">
                {formatRupiah(item.subtotal)}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Customer note */}
      <div className="mt-4 rounded-lg bg-stone-50 p-3 text-sm">
        <p className="font-semibold">
          Catatan Pesanan
        </p>

        <p className="mt-1 text-stone-600">
          {order.customerNote || '-'}
        </p>
      </div>

      {/* Payment */}
      <div className="mt-3 rounded-lg bg-stone-50 p-3 text-sm">
        <p className="font-semibold">
          Metode Pembayaran
        </p>

        <p className="mt-1 text-stone-600">
          {order.paymentMethod === 'QRIS'
            ? 'QRIS'
            : 'Cash'}
        </p>
      </div>

      {/* Total */}
      <div className="mt-4 flex justify-between border-t border-stone-200 pt-4">
        <span className="font-semibold">
          Total
        </span>

        <span className="text-lg font-bold">
          {formatRupiah(order.totalAmount)}
        </span>
      </div>

      {/* Actions */}
      `<div className="mt-5 flex flex-wrap gap-2">
        {/* Konfirmasi pembayaran */}
        {canConfirmPayment && (
          <button
            type="button"
            onClick={() => onChange('PAID')}
            className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-[0.98]"
          >
            Konfirmasi Pembayaran
          </button>
        )}

        {/* Batalkan pesanan */}
        {canCancel && (
          <button
            type="button"
            onClick={() => onChange('CANCELED')}
            className="flex items-center gap-1.5 rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-800 active:scale-[0.98]"
          >
            Batalkan
          </button>
        )}

        {/* Proses pesanan */}
        {canPrepare && (
          <button
            type="button"
            onClick={() => onChange('PREPARING')}
            className="rounded-lg bg-amber-800 px-3 py-2 text-sm font-semibold text-white transition hover:bg-amber-900 active:scale-[0.98]"
          >
            Proses Pesanan
          </button>
        )}

        {/* Tandai selesai */}
        {canComplete && (
          <button
            type="button"
            onClick={() => onChange('COMPLETED')}
            className="flex items-center gap-1.5 rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-green-800 active:scale-[0.98]"
          >
            <span>✓</span>
            Tandai Selesai
          </button>
        )}
      </div>
    </article>
  )
}