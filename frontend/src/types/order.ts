export type OrderStatus =
  | 'WAITING_PAYMENT'
  | 'PAID'
  | 'PREPARING'
  | 'COMPLETED'
  | 'EXPIRED'
  | 'CANCELED'

export type PaymentMethod = 'CASH' | 'QRIS'

export interface CartItem {
  productId: string
  name: string
  imageUrl?: string | null
  price: number
  quantity: number
  note?: string
}

export interface OrderItem {
  id?: string
  menuId: string
  menuNameSnapshot: string
  unitPrice: number
  qty: number
  subtotal: number
  note?: string | null
}

export interface Order {
  id: string
  orderCode: string
  tableId: string
  table?: {
  id: string
  name: string
}
  customerName: string
  customerNote?: string | null
  paymentMethod: PaymentMethod
  status: OrderStatus
  totalAmount: number
  expiresAt?: string | null
  paidAt?: string | null
  createdAt: string
  items: OrderItem[]
}

export interface CreateOrderInput {
  tableId: string
  idempotencyKey: string
  customerName: string
  customerNote?: string
  paymentMethod: PaymentMethod
  items: {
    menuId: string
    qty: number
    note?: string
  }[]
}