import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CartItem } from '../types/order'
import { CartContext, type CartContextValue } from './CartContext'

const STORAGE_KEY = 'orderly-cart'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalQuantity: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addItem: (item) =>
        setItems((current) => {
          const existing = current.find(
            (i) => i.productId === item.productId,
          )

          if (!existing) return [...current, item]

          return current.map((i) =>
            i.productId === item.productId
              ? {
                  ...i,
                  quantity: i.quantity + item.quantity,
                  note: item.note ?? i.note,
                }
              : i,
          )
        }),
      setQuantity: (productId, quantity) =>
        setItems((current) =>
          quantity <= 0
            ? current.filter((i) => i.productId !== productId)
            : current.map((i) =>
                i.productId === productId ? { ...i, quantity } : i,
              ),
        ),
      removeItem: (productId) =>
        setItems((current) =>
          current.filter((i) => i.productId !== productId),
        ),
      clear: () => setItems([]),
    }),
    [items],
  )

  return (
    <CartContext.Provider value={value}>{children}</CartContext.Provider>
  )
}