import { products } from '../mocks/menu'
import { cafeConfig, sampleOrder } from '../mocks/order'
import type { CafeConfig } from '../types/config'
import type { CreateOrderInput, Order } from '../types/order'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const orders: Order[] = [sampleOrder]

export async function fetchCafeConfig(): Promise<CafeConfig> {
  await delay(300)
  return cafeConfig
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  await delay(500)
  const items = input.items.map((i) => {
    const product = products.find((p) => p.id === i.productId)
    if (!product || !product.isAvailable) throw new Error('Produk tidak tersedia')
    return { productName: product.name, unitPrice: product.price, quantity: i.quantity, note: i.note }
  })
  const order: Order = {
    ...input,
    items,
    orderNumber: `ORD-${1024 + orders.length}`,
    status: 'NEW',
    total: items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
    createdAt: new Date().toISOString(),
  }
  orders.push(order)
  return order
}

export async function fetchOrder(orderNumber: string): Promise<Order> {
  await delay(300)
  const order = orders.find((o) => o.orderNumber === orderNumber)
  if (!order) throw new Error('Pesanan tidak ditemukan')
  return order
}