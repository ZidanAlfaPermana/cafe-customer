import type { Order } from '../types/order'

export const sampleOrder: Order = {
  id: 'order-001',
  orderCode: 'ORD-0001',
  tableId: 'table-001',
  customerName: 'Budi',
  customerNote: 'Tidak terlalu manis',
  paymentMethod: 'CASH',
  status: 'PREPARING',
  totalAmount: 50000,
  expiresAt: null,
  paidAt: null,
  createdAt: new Date().toISOString(),

  items: [
    {
      id: 'item-001',
      menuId: 'menu-001',
      menuNameSnapshot: 'Iced Latte',
      unitPrice: 15000,
      qty: 2,
      subtotal: 30000,
      note: null,
    },
    {
      id: 'item-002',
      menuId: 'menu-002',
      menuNameSnapshot: 'Croissant',
      unitPrice: 20000,
      qty: 1,
      subtotal: 20000,
      note: null,
    },
  ],
}