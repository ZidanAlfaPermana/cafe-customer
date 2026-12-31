import type { Category, Product } from '../types/menu'

export const categories: Category[] = [
  { id: '1', name: 'Coffee' },
  { id: '2', name: 'Food' },
  { id: '3', name: 'Dessert' },
  { id: '4', name: 'Drinks' },
]

export const products: Product[] = [
  {
    id: '1',
    categoryId: '1',
    name: 'Iced Latte',
    description: 'Smooth coffee with fresh milk and ice.',
    price: 28000,
    imageUrl: '/images/iced-latte.jpg',
    isAvailable: true,
  },
  {
    id: '2',
    categoryId: '2',
    name: 'Chicken Burger',
    description: 'Grilled chicken, fresh lettuce, and house sauce.',
    price: 35000,
    imageUrl: '/images/chicken-burger.jpg',
    isAvailable: true,
  },
  {
    id: '3',
    categoryId: '3',
    name: 'Chocolate Cake',
    description: 'Rich chocolate cake with ganache.',
    price: 25000,
    imageUrl: '/images/chocolate-cake.jpg',
    isAvailable: true,
  },
  {
    id: '4',
    categoryId: '4',
    name: 'Matcha Latte',
    description: 'Creamy matcha with steamed milk.',
    price: 30000,
    imageUrl: '/images/matcha-latte.jpg',
    isAvailable: false,
  },
]

export type ProductInput = Omit<Product, 'id' | 'isAvailable'>

export function addProduct(input: ProductInput) {
  const id = String(
    Math.max(0, ...products.map((p) => Number(p.id))) + 1,
  )

  products.push({
    ...input,
    id,
    isAvailable: false,
  })
}

export function updateProduct(id: string, input: ProductInput) {
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) return

  products[index] = {
    ...input,
    id,
    isAvailable: products[index].isAvailable,
  }
}

export function deleteProduct(id: string) {
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) return

  products.splice(index, 1)
}

export function setAvailability(id: string, isAvailable: boolean) {
  const index = products.findIndex((p) => p.id === id)
  if (index === -1) return

  products[index].isAvailable = isAvailable
}