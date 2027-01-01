import type { Category, Product } from '../types/menu'
import { api } from './client'

const BACKEND_URL = 'http://localhost:3000'

export interface MenuResponse {
  data: Product[]
  total: number
  page: number
  limit: number
}

export interface MenuInput {
  name: string
  description?: string
  price: number
  isAvailable?: boolean
  categoryId?: string | null
}

function withImageUrl(product: Product): Product {
  return {
    ...product,
    imageUrl: product.imageUrl
      ? product.imageUrl.startsWith('http')
        ? product.imageUrl
        : `${BACKEND_URL}${product.imageUrl}`
      : null,
  }
}

export const fetchCategories = async (): Promise<Category[]> => {
  const response = await api<Category[] | { data: Category[] }>(
    '/categories?limit=100&sortBy=sortOrder&order=ASC',
  )

  if (Array.isArray(response)) {
    return response
  }

  return response.data ?? []
}

export const fetchProducts = async (): Promise<Product[]> => {
  const response = await api<Product[] | MenuResponse>(
    '/menus?limit=100&sortBy=name&order=ASC',
  )

  const products = Array.isArray(response)
    ? response
    : response.data ?? []

  return products.map(withImageUrl)
}

export const fetchMenusSorted = async (
    sortBy: 'name' | 'popular' | 'terjual',
    order: 'ASC' | 'DESC' = 'DESC',
    limit = 100,
): Promise<Product[]> => {
  const response = await api<Product[] | MenuResponse>(
      `/menus?limit=${limit}&sortBy=${sortBy}&order=${order}`,
  )

  const products = Array.isArray(response)
      ? response
      : response.data ?? []

  return products.map(withImageUrl)
}

export const fetchProduct = async (
  id: string,
): Promise<Product> => {
  const product = await api<Product>(`/menus/${id}`)

  return withImageUrl(product)
}

export const saveMenu = (
  input: MenuInput,
  id?: string,
) =>
  api<Product>(
    id ? `/menus/${id}` : '/menus',
    id ? 'PUT' : 'POST',
    input,
  )

export const saveMenuWithImage = async (
  input: MenuInput,
  image: File,
  id?: string,
) => {
  const formData = new FormData()

  formData.append('name', input.name)
  formData.append('description', input.description ?? '')
  formData.append('price', String(input.price))
  formData.append(
    'isAvailable',
    String(input.isAvailable ?? false),
  )

  if (input.categoryId) {
    formData.append('categoryId', input.categoryId)
  }

  formData.append('image', image)

  return api<Product>(
    id ? `/menus/${id}` : '/menus',
    id ? 'PUT' : 'POST',
    formData,
  )
}

export const likeMenu = (id: string) =>
    api<{ liked?: boolean; likeCount?: number }>(`/menus/${id}/like`, 'POST')

export const unlikeMenu = (id: string) =>
    api<{ liked?: boolean; likeCount?: number }>(`/menus/${id}/like`, 'DELETE')

export const deleteMenu = (id: string) =>
  api<void>(`/menus/${id}`, 'DELETE')