import { useContext } from 'react'
import { CartContext, type CartValue } from './cart-context'

export function useCart(): CartValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside <CartProvider>')
  return ctx
}
