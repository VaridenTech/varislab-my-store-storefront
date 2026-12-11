import { describe, expect, test } from 'vitest'

import { getFilledStarCount } from './rating.ts'
import {
  formatDiscountLabel,
  getOriginalPrice,
  shouldShowDiscount,
} from './pricing.ts'
import { formatPrice } from './format.ts'

describe('rating and pricing rules', () => {
  test('star counts round to the nearest whole star', () => {
    expect(getFilledStarCount(2.56)).toBe(3)
    expect(getFilledStarCount(4.96)).toBe(5)
    expect(getFilledStarCount(3.5)).toBe(4)
  })

  test('original price and discount labels match brief examples', () => {
    expect(formatPrice(getOriginalPrice(9.99, 10.48))).toBe('$11.16')
    expect(formatPrice(getOriginalPrice(49.99, 1.89))).toBe('$50.95')
    expect(formatDiscountLabel(10.48)).toBe('10% Off')
  })

  test('near-zero discounts are hidden', () => {
    expect(shouldShowDiscount(0.16)).toBe(false)
    expect(shouldShowDiscount(1.89)).toBe(true)
  })
})