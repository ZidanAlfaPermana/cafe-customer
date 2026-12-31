const KEY = 'orderly-my-orders'

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  )
}

export function getMyOrders(): string[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(KEY) ?? '[]',
    )

    if (!Array.isArray(data)) {
      return []
    }

    // Hanya ambil UUID.
    // Order code lama seperti ORD-1031 dibuang.
    return data.filter(
      (id): id is string =>
        typeof id === 'string' && isUuid(id),
    )
  } catch {
    return []
  }
}

export function addMyOrder(orderId: string) {
  if (!isUuid(orderId)) {
    return
  }

  const orders = getMyOrders()

  const updated = [
    orderId,
    ...orders.filter((id) => id !== orderId),
  ]

  localStorage.setItem(
    KEY,
    JSON.stringify(updated),
  )
}