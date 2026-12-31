import type { OrderStatus } from '../types/order'

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  WAITING_PAYMENT: 'Menunggu Pembayaran',
  PAID: 'Pembayaran Diterima',
  PREPARING: 'Pesanan Diproses',
  COMPLETED: 'Pesanan Selesai',
  EXPIRED: 'Pesanan Kedaluwarsa',
  CANCELED: 'Pesanan Dibatalkan',
}

export function getOrderStatusLabel(status: OrderStatus) {
  return ORDER_STATUS_LABEL[status]
}

export const TERMINAL_ORDER_STATUSES: OrderStatus[] = [
  'COMPLETED',
  'EXPIRED',
  'CANCELED',
]