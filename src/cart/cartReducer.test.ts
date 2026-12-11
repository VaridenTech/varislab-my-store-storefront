import { describe, expect, test } from 'vitest'

import { cartReducer, initialCartState } from './cartReducer.ts'

const sampleItem = {
  id: 1,
  title: 'Test Product',
  thumbnail: 'https://cdn.example/t.webp',
  price: 9.99,
  discountPercentage: 10,
  stock: 3,
}

describe('cart reducer', () => {
  test('adds a new item with quantity 1', () => {
    const next = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      item: sampleItem,
    })
    expect(next.items).toEqual([{ ...sampleItem, quantity: 1 }])
  })

  test('merges duplicate items and respects stock ceiling', () => {
    const withOne = cartReducer(initialCartState, {
      type: 'ADD_ITEM',
      item: sampleItem,
    })
    const withTwo = cartReducer(withOne, {
      type: 'ADD_ITEM',
      item: sampleItem,
    })
    const atCap = cartReducer(withTwo, {
      type: 'ADD_ITEM',
      item: sampleItem,
    })

    expect(withTwo.items[0]?.quantity).toBe(2)
    expect(atCap.items[0]?.quantity).toBe(3)
    const unchanged = cartReducer(atCap, {
      type: 'ADD_ITEM',
      item: sampleItem,
    })
    expect(unchanged).toEqual(atCap)
  })
})
