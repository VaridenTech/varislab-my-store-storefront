export function getOriginalPrice(
  price: number,
  discountPercentage: number,
): number {
  return Math.round((price / (1 - discountPercentage / 100)) * 100) / 100
}

export function getRoundedDiscountPercentage(discountPercentage: number): number {
  return Math.round(discountPercentage)
}

export function shouldShowDiscount(discountPercentage: number): boolean {
  return getRoundedDiscountPercentage(discountPercentage) > 0
}

export function formatDiscountLabel(discountPercentage: number): string {
  return `${getRoundedDiscountPercentage(discountPercentage)}% Off`
}