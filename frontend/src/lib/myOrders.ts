const KEY = 'orderly-my-orders'

export function getMyOrders(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

export function addMyOrder(orderNumber: string) {
  const orders = getMyOrders()

  if (orders.includes(orderNumber)) return

  localStorage.setItem(KEY, JSON.stringify([orderNumber, ...orders]))
}