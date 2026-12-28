export type PickupMethod = 'PICK_UP' | 'DELIVER_TO_TABLE'
export type OrderStatus = 'NEW' | 'READY' | 'COMPLETED' | 'CANCELLED'

// Isi keranjang: hanya ada di browser, belum dikirim ke server.
export interface CartItem {
  productId: number
  name: string
  imageUrl?: string
  price: number
  quantity: number
  note?: string
}

// Satu baris pesanan dari server. Nama dan harga adalah salinan saat checkout.
export interface OrderItem {
  productName: string
  unitPrice: number
  quantity: number
  note?: string
}

export interface Order {
  orderNumber: string
  customerName: string // tambah
  tableCode: string
  pickupMethod: PickupMethod
  status: OrderStatus
  note?: string
  items: OrderItem[]
  total: number
  createdAt: string
}

// Data yang dikirim saat checkout. Sengaja tanpa harga dan total:
// server yang menghitungnya dari database.
export interface CreateOrderInput {
  tableCode: string
  customerName: string
  pickupMethod: PickupMethod
  note?: string
  items: { productId: number; quantity: number; note?: string }[]
}