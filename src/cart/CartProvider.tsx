import {
  createContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react'

import { cartReducer, getCartItemCount, initialCartState } from './cartReducer.ts'
import { loadCartFromStorage, saveCartToStorage } from './cartStorage.ts'
import type { CartAction, CartItemInput, CartState } from './types.ts'

type CartContextValue = {
  state: CartState
  itemCount: number
  dispatch: React.Dispatch<CartAction>
  addItem: (item: CartItemInput) => void
  getItemQuantity: (id: number) => number
}

export const CartContext = createContext<CartContextValue | undefined>(undefined)

type CartProviderProps = {
  children: ReactNode
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(
    cartReducer,
    initialCartState,
    () => loadCartFromStorage(),
  )

  useEffect(() => {
    saveCartToStorage(state)
  }, [state])

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== 'my-store:cart:v1') {
        return
      }
      dispatch({ type: 'REPLACE', state: loadCartFromStorage() })
    }

    window.addEventListener('storage', handleStorage)
    return () => {
      window.removeEventListener('storage', handleStorage)
    }
  }, [])

  const value = useMemo<CartContextValue>(() => {
    return {
      state,
      itemCount: getCartItemCount(state),
      dispatch,
      addItem(item: CartItemInput) {
        dispatch({ type: 'ADD_ITEM', item })
      },
      getItemQuantity(id: number) {
        return state.items.find((cartItem) => cartItem.id === id)?.quantity ?? 0
      },
    }
  }, [state])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}