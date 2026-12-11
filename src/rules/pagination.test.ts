import { describe, expect, test } from 'vitest'

import {
  clampPage,
  getPageCount,
  parsePageParam,
  PRODUCTS_PAGE_SIZE,
  productsListHref,
} from './pagination.ts'

describe('pagination rules', () => {
  test('27 products with page size 20 yields 2 pages', () => {
    expect(getPageCount(27, PRODUCTS_PAGE_SIZE)).toBe(2)
  })

  test('invalid page param falls back to page 1', () => {
    expect(parsePageParam(null)).toBe(1)
    expect(parsePageParam('abc')).toBe(1)
    expect(parsePageParam('0')).toBe(1)
    expect(parsePageParam('-1')).toBe(1)
  })

  test('page above last page clamps to page 1', () => {
    expect(clampPage(5, 27, PRODUCTS_PAGE_SIZE)).toBe(1)
    expect(clampPage(2, 27, PRODUCTS_PAGE_SIZE)).toBe(2)
  })

  test('page 1 has no page query in href', () => {
    expect(productsListHref('groceries', 1)).toBe('/products?category=groceries')
    expect(productsListHref('groceries', 2)).toBe(
      '/products?category=groceries&page=2',
    )
  })
})