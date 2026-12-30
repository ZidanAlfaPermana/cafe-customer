import type { Category, Product } from '../types/menu'

export const categories: Category[] = [
  { id: 1, name: 'Coffee' },
  { id: 2, name: 'Food' },
  { id: 3, name: 'Dessert' },
  { id: 4, name: 'Drinks' },
]

export const products: Product[] = [
  {
    id: 1,
    categoryId: 1,
    name: 'Iced Latte',
    description: 'Smooth coffee with fresh milk and ice.',
    price: 28000,
    imageUrl: '/images/iced-latte.jpg',
    isAvailable: true,
  },
  {
    id: 2,
    categoryId: 2,
    name: 'Chicken Burger',
    description: 'Grilled chicken, fresh lettuce, and house sauce.',
    price: 35000,
    imageUrl: '/images/chicken-burger.jpg',
    isAvailable: true,
  },
  {
    id: 3,
    categoryId: 3,
    name: 'Chocolate Cake',
    description: 'Rich chocolate cake with ganache.',
    price: 25000,
    imageUrl: '/images/chocolate-cake.jpg',
    isAvailable: true,
  },
  {
    id: 4,
    categoryId: 4,
    name: 'Matcha Latte',
    description: 'Creamy matcha with steamed milk.',
    price: 30000,
    imageUrl: '/images/matcha-latte.jpg',
    isAvailable: false, // untuk menguji tampilan produk habis
  },
]

export function toggleProductAvailability(productId: number) {
  const product = products.find(
    (p) => p.id === productId,
  )

  if (!product) return

  product.isAvailable = !product.isAvailable
}

const DB_KEY = 'orderly-mock-menu-v2'
type ProductInput = Omit<(typeof products)[number], 'id' | 'isAvailable'>

export function syncProducts() {
  try {
    const saved = localStorage.getItem(DB_KEY)
    if (saved) products.splice(0, products.length, ...JSON.parse(saved))
  } catch {
    // data rusak: pakai data awal
  }
}

const persist = () => localStorage.setItem(DB_KEY, JSON.stringify(products))

export function addProduct(input: ProductInput) {
  const id = Math.max(0, ...products.map((p) => p.id)) + 1
  products.push({ ...input, id, isAvailable: true })
  persist()
}

export function updateProduct(id: number, input: ProductInput) {
  const i = products.findIndex((p) => p.id === id)
  if (i >= 0) products[i] = { ...products[i], ...input }
  persist()
}

export function deleteProduct(id: number) {
  const i = products.findIndex((p) => p.id === id)
  if (i >= 0) products.splice(i, 1)
  persist()
}

export function setAvailability(id: number, available: boolean) {
  const i = products.findIndex((p) => p.id === id)
  if (i >= 0) products[i] = { ...products[i], isAvailable: available }
  persist()
}

syncProducts()