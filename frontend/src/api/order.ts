import { api } from './client'
import type { CreateOrderInput, Order, OrderStatus } from '../types/order'

export function createOrder(input: CreateOrderInput) {
  return api<Order>('/orders', 'POST', input)
}

export function fetchOrder(id: string) {
  return api<Order>(`/orders/${id}`)
}


export function updateOrderStatus(
  id: string,
  status: OrderStatus,
) {
  return api<Order>(
    `/orders/${id}/status`,
    'PATCH',
    {
      status,
    },
  )
}

export function fetchOrders(params?: {
  status?: OrderStatus
  tableId?: string
  page?: number
  limit?: number
}) {
  const search = new URLSearchParams()

  if (params?.status) {
    search.set('status', params.status)
  }

  if (params?.tableId) {
    search.set('tableId', params.tableId)
  }

  if (params?.page) {
    search.set('page', String(params.page))
  }

  if (params?.limit) {
    search.set('limit', String(params.limit))
  }

  const query = search.toString()

  return api<Order[]>(
    `/orders${query ? `?${query}` : ''}`,
  )
}