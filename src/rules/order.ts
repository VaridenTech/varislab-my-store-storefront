import type { CartItem } from '../cart/types.ts'
import { normalizePhone } from './address.ts'
import type { AddressFields } from './address.ts'

export type PlaceOrderPayload = {
  userId: number
  products: { id: number; quantity: number }[]
  address: {
    address: string
    email: string
    phone: string
  }
}

export function buildPlaceOrderPayload(
  items: CartItem[],
  saved: AddressFields,
): PlaceOrderPayload {
  return {
    userId: 1,
    products: items.map((item) => ({ id: item.id, quantity: item.quantity })),
    address: {
      address: saved.address.trim(),
      email: saved.email.trim(),
      phone: normalizePhone(saved.phone),
    },
  }
}