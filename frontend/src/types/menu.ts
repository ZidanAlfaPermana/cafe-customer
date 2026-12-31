export interface Category {
  id: string
  name: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  price: number
  isAvailable: boolean
  imageUrl: string | null
  categoryId: string | null
}