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

export function addProduct(
  product: Omit<Product, 'id' | 'isAvailable'>,
) {
  const newId =
    products.length > 0
      ? Math.max(...products.map((p) => p.id)) + 1
      : 1

  products.push({
    ...product,
    id: newId,
    isAvailable: true,
  })
}

export function toggleProductAvailability(productId: number) {
  const product = products.find(
    (p) => p.id === productId,
  )

  if (!product) return

  product.isAvailable = !product.isAvailable
}