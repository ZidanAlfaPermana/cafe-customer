import type { CafeConfig } from '../types/config'
import type { Order } from '../types/order'

export const cafeConfig: CafeConfig = {
  cafeName: 'Skyview Cafe',
  pickupMethods: ['PICK_UP', 'DELIVER_TO_TABLE'],
}

// Total 28.000 + 2 x 35.000 = 98.000
export const sampleOrder: Order = {
  orderNumber: 'ORD-1024',
  tableCode: '12',
  customerName: 'Ajeng',
  pickupMethod: 'PICK_UP',
  status: 'NEW',
  items: [
    { productName: 'Iced Latte', unitPrice: 28000, quantity: 1 },
    { productName: 'Chicken Burger', unitPrice: 35000, quantity: 2 },
  ],
  total: 98000,
  createdAt: '2026-12-22T10:42:00+07:00',
}