export type CartItem = {
  id: number
  title: string
  thumbnail: string
  price: number
  discountPercentage: number
  stock: number
  quantity: number
}

export type CartState = {
  items: CartItem[]
}

export type CartItemInput = Omit<CartItem, 'quantity'>

export type CartAction =
  | { type: 'ADD_ITEM'; item: CartItemInput }
  | { type: 'INCREMENT'; id: number }
  | { type: 'DECREMENT'; id: number }
  | { type: 'REMOVE'; id: number }
  | { type: 'CLEAR' }
  | { type: 'REPLACE'; state: CartState }