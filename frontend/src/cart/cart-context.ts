import { createContext } from 'react'

export interface CartLine {
  productId: string
  quantity: number
}

export interface CartValue {
  lines: CartLine[]
  itemCount: number
  /** Display estimate only; the backend computes the real total. */
  estimatedSubtotal: number
  add: (productId: string, quantity: number) => void
  setQuantity: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  clear: () => void
}

export const CartContext = createContext<CartValue | null>(null)
