import { products } from '../mocks/menu'
import { cafeConfig, sampleOrder } from '../mocks/order'
import type { CafeConfig } from '../types/config'
import type { CreateOrderInput, Order } from '../types/order'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const KEY = 'orderly-mock-orders'

function load(): Order[] {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as Order[]) : [sampleOrder]
  } catch {
    return [sampleOrder]
  }
}

const save = (orders: Order[]) => localStorage.setItem(KEY, JSON.stringify(orders))

export async function fetchCafeConfig(): Promise<CafeConfig> {
  await delay(300)
  return cafeConfig
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  if (!navigator.onLine) throw new Error('Tidak ada koneksi internet. Pesanan belum terkirim.')
  await delay(500)
  const items = input.items.map((i) => {
    const product = products.find((p) => p.id === i.productId)
    if (!product || !product.isAvailable) throw new Error('Produk tidak tersedia')
    return { productName: product.name, unitPrice: product.price, quantity: i.quantity, note: i.note }
  })
  const orders = load()
  const order: Order = {
    ...input,
    items,
    orderNumber: `ORD-${1024 + orders.length}`,
    status: 'NEW',
    total: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    createdAt: new Date().toISOString(),
  }
  save([...orders, order])
  return order
}

export async function fetchOrder(orderNumber: string): Promise<Order> {
  await delay(300)
  const order = load().find((o) => o.orderNumber === orderNumber)
  if (!order) throw new Error('Pesanan tidak ditemukan')
  return order
}

export async function fetchOrders(): Promise<Order[]> {
  return load()
}

export async function updateOrderStatus(orderNumber: string, status: Order['status']) {
  save(load().map((o) => (o.orderNumber === orderNumber ? { ...o, status } : o)))
}