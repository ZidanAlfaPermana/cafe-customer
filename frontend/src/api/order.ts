import { cafeConfig } from '../mocks/order'
import type { CafeConfig } from '../types/config'
import type { CreateOrderInput } from '../types/order'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchCafeConfig(): Promise<CafeConfig> {
  await delay(300)
  return cafeConfig
}

export async function createOrder(input: CreateOrderInput) {
  await delay(500)
  console.log('Pesanan dikirim:', input)
  return { orderNumber: 'ORD-1024' }
}