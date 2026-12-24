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