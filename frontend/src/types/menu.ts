export interface Category {
  id: number
  name: string
}

export interface Product {
  id: number
  categoryId: number
  name: string
  description: string
  price: number // rupiah, bilangan bulat
  imageUrl: string
  isAvailable: boolean
}