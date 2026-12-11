import type { CartAction, CartState } from './types.ts'

export const initialCartState: CartState = {
  items: [],
}

export function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'REPLACE':
      return action.state
    case 'CLEAR':
      return initialCartState
    case 'ADD_ITEM': {
      if (action.item.stock <= 0) {
        return state
      }
      const existing = state.items.find((item) => item.id === action.item.id)
      if (existing) {
        if (existing.quantity >= existing.stock) {
          return state
        }
        return {
          items: state.items.map((item) =>
            item.id === action.item.id
              ? { ...item, quantity: item.quantity + 1 }
              : item,
          ),
        }
      }
      return {
        items: [...state.items, { ...action.item, quantity: 1 }],
      }
    }
    case 'INCREMENT': {
      return {
        items: state.items.map((item) => {
          if (item.id !== action.id) {
            return item
          }
          if (item.quantity >= item.stock) {
            return item
          }
          return { ...item, quantity: item.quantity + 1 }
        }),
      }
    }
    case 'DECREMENT': {
      return {
        items: state.items.map((item) => {
          if (item.id !== action.id) {
            return item
          }
          if (item.quantity <= 1) {
            return item
          }
          return { ...item, quantity: item.quantity - 1 }
        }),
      }
    }
    case 'REMOVE':
      return {
        items: state.items.filter((item) => item.id !== action.id),
      }
    default:
      return state
  }
}

export function getCartItemCount(state: CartState): number {
  return state.items.reduce((total, item) => total + item.quantity, 0)
}