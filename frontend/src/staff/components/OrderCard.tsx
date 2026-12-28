import { useState } from 'react'
import { products } from '../../mocks/menu'
import { formatRupiah } from '../../lib/format'
import type { Order } from '../../types/order'

const labels = { NEW: 'Baru', READY: 'Siap', COMPLETED: 'Selesai', CANCELLED: 'Batal' }

interface Props {
  order: Order
  onChange: (status: Order['status']) => void
}

export default function OrderCard({ order, onChange }: Props) {
  const [detail, setDetail] = useState(false)
  const time = new Date(order.createdAt).toLocaleTimeString('id-ID', {
    hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
  })
  const active = order.status === 'NEW' || order.status === 'READY'

  return (
    <article className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm lg:grid-cols-[180px_minmax(0,1fr)]">
      <div className="rounded-xl bg-[#fbf1e9] p-4">
        <h2 className="text-2xl font-bold">#{order.orderNumber}</h2>
        <p className="mt-2">🕘 {time} WIB</p>
        <p>🪑 Meja {order.tableCode}</p>
        <span className="mt-2 inline-block rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-800">
          {labels[order.status]}
        </span>
      </div>

      <div className="min-w-0">
        <h3 className="font-bold">Daftar Pesanan</h3>
        {order.items.map((item, i) => (
        <div key={i} className="mt-3 flex items-center gap-3">
            <img
            src={products.find((p) => p.name === item.productName)?.imageUrl}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg bg-stone-100 object-cover"
            />
            <div className="min-w-0 flex-1">
            <p>{item.productName} × {item.quantity}</p>
            <p className="text-sm text-stone-600">{formatRupiah(item.unitPrice * item.quantity)}</p>
            {detail && item.note && <p className="text-xs text-stone-500">{item.note}</p>}
            </div>
        </div>
        ))}         

        <div className="mt-4 flex justify-between border-t pt-3 font-bold">
          <span>Total</span>
          <span>{formatRupiah(order.total)}</span>
        </div>

        {detail && (
          <p className="mt-2 text-sm text-stone-600">
            Pemesan: {order.customerName}<br />
            Pengambilan: {order.pickupMethod === 'PICK_UP' ? 'Ambil di kasir' : 'Antar ke meja'}<br />
            Catatan: {order.note || '-'}
          </p>
        )}

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button onClick={() => setDetail(!detail)} className="rounded-full border border-[#603a1f] px-4 py-2">
            {detail ? 'Tutup Detail' : 'Lihat Detail'}
          </button>
          {active && (
            <>
              <button onClick={() => onChange('CANCELLED')} className="rounded-full px-4 py-2 text-red-700">
                Batalkan
              </button>
              <button
                onClick={() => onChange(order.status === 'NEW' ? 'READY' : 'COMPLETED')}
                className="rounded-full bg-[#603a1f] px-4 py-2 text-white"
              >
                {order.status === 'NEW' ? 'Tandai Siap' : '✓ Tandai Selesai'}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}