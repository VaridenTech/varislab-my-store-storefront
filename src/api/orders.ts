import { useMutation } from '@tanstack/react-query'

import { apiRequest } from './client.ts'
import type { PlaceOrderPayload } from '../rules/order.ts'

// Any 2xx answer means the order was placed. The response body is never read,
// so the API is free to answer with any body or none.
export async function placeOrder(payload: PlaceOrderPayload): Promise<void> {
  await apiRequest('/carts/add', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function usePlaceOrderMutation() {
  return useMutation({
    mutationFn: placeOrder,
    retry: false,
  })
}