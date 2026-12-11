import type { CartItem, CartState } from './types.ts'

const STORAGE_KEY = 'my-store:cart:v1'

type StoredCartItem = {
  id: number
  title: string
  thumbnail: string
  price: number
  discountPercentage: number
  stock: number
  quantity: number
}

function isStoredCartItem(value: unknown): value is StoredCartItem {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const item = value as Record<string, unknown>
  return (
    typeof item.id === 'number' &&
    typeof item.title === 'string' &&
    typeof item.thumbnail === 'string' &&
    typeof item.price === 'number' &&
    typeof item.discountPercentage === 'number' &&
    typeof item.stock === 'number' &&
    typeof item.quantity === 'number'
  )
}

function isStoredCartState(value: unknown): value is StoredCartItem[] {
  return Array.isArray(value) && value.every(isStoredCartItem)
}

export function loadCartFromStorage(): CartState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { items: [] }
    }
    const parsed: unknown = JSON.parse(raw)
    if (!isStoredCartState(parsed)) {
      return { items: [] }
    }
    return {
      items: parsed.map(
        (item): CartItem => ({
          id: item.id,
          title: item.title,
          thumbnail: item.thumbnail,
          price: item.price,
          discountPercentage: item.discountPercentage,
          stock: item.stock,
          quantity: item.quantity,
        }),
      ),
    }
  } catch {
    return { items: [] }
  }
}

export function saveCartToStorage(state: CartState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items))
}