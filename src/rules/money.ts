import { getOriginalPrice } from './pricing.ts'
import { formatPrice } from './format.ts'

export function toCents(amount: number): number {
  return Math.round(amount * 100)
}

export function fromCents(cents: number): number {
  return cents / 100
}

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}

export function getLineTotalCents(price: number, quantity: number): number {
  return toCents(price) * quantity
}

export function getCartSubtotalCents(
  items: { price: number; quantity: number }[],
): number {
  return sumCents(items.map((item) => getLineTotalCents(item.price, item.quantity)))
}

export function getYouSavePerUnit(price: number, discountPercentage: number): number {
  const original = getOriginalPrice(price, discountPercentage)
  return Math.max(0, Math.round((original - price) * 100) / 100)
}

export function formatYouSave(price: number, discountPercentage: number): string {
  return `You Save: ${formatPrice(getYouSavePerUnit(price, discountPercentage))}`
}

export const DELIVERY_OPTIONS = {
  standard: { label: 'Standard Delivery', description: 'Approx 5 to 7 Days', fee: 5.99 },
  express: { label: 'Express Delivery', description: 'Approx 1 - 2 Days', fee: 15.99 },
} as const

export type DeliveryKey = keyof typeof DELIVERY_OPTIONS

export function getCheckoutTotalCents(
  subtotalCents: number,
  delivery: DeliveryKey,
): { shippingCents: number; totalCents: number } {
  const shippingCents = toCents(DELIVERY_OPTIONS[delivery].fee)
  return { shippingCents, totalCents: subtotalCents + shippingCents }
}