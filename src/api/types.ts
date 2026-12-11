export type Category = {
  slug: string
  name: string
  url: string
}

export type ProductListItem = {
  id: number
  title: string
  brand?: string
  price: number
  discountPercentage: number
  rating: number
  reviews?: unknown[]
  thumbnail: string
}

export type ProductsByCategoryResponse = {
  products: ProductListItem[]
  total: number
  skip: number
  limit: number
}

export type ProductReview = {
  rating: number
  comment: string
  date: string
  reviewerName: string
  reviewerEmail: string
}

export type ProductDetail = {
  id: number
  title: string
  description: string
  brand?: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  sku: string
  availabilityStatus: string
  shippingInformation: string
  warrantyInformation: string
  images: string[]
  thumbnail: string
  reviews: ProductReview[]
}