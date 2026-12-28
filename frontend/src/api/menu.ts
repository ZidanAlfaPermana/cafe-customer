import { categories, products } from '../mocks/menu'
import type { Category, Product } from '../types/menu'

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchCategories(): Promise<Category[]> {
  await delay(400)
  return categories
}

export async function fetchProducts(): Promise<Product[]> {
  await delay(400)
  return products
}

export async function fetchProduct(id: number): Promise<Product> {
  await delay(300)
  const product = products.find((p) => p.id === id)
  if (!product) throw new Error('Produk tidak ditemukan')
  return product
}

const MENU_KEY = 'orderly-mock-menu'
type NewProduct = Omit<(typeof products)[number], 'id' | 'isAvailable'>

function loadAdded(): typeof products {
  try {
    return JSON.parse(localStorage.getItem(MENU_KEY) ?? '[]')
  } catch {
    return []
  }
}

products.push(...loadAdded())

export function addProduct(input: NewProduct) {
  const id = Math.max(0, ...products.map((p) => p.id)) + 1
  const product = { ...input, id, isAvailable: true }
  localStorage.setItem(MENU_KEY, JSON.stringify([...loadAdded(), product]))
  products.push(product)
}

