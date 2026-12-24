import { useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { CartContext, type CartLine, type CartValue } from './cart-context'
import { PRODUCT } from '../lib/product'

type Action =
  | { type: 'add'; productId: string; quantity: number }
  | { type: 'set'; productId: string; quantity: number }
  | { type: 'remove'; productId: string }
  | { type: 'clear' }

const STORAGE_KEY = 'cwa-keys.cart'

const clamp = (n: number) => Math.max(1, Math.min(PRODUCT.maxQuantity, Math.round(n)))

function reducer(lines: CartLine[], action: Action): CartLine[] {
  switch (action.type) {
    case 'add': {
      const existing = lines.find((l) => l.productId === action.productId)
      if (!existing) return [...lines, { productId: action.productId, quantity: clamp(action.quantity) }]
      return lines.map((l) =>
        l.productId === action.productId ? { ...l, quantity: clamp(l.quantity + action.quantity) } : l,
      )
    }
    case 'set':
      return lines.map((l) => (l.productId === action.productId ? { ...l, quantity: clamp(action.quantity) } : l))
    case 'remove':
      return lines.filter((l) => l.productId !== action.productId)
    case 'clear':
      return []
  }
}

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((l): l is CartLine => typeof l?.productId === 'string' && typeof l?.quantity === 'number')
      .filter((l) => l.productId === PRODUCT.id)
      .map((l) => ({ productId: l.productId, quantity: clamp(l.quantity) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
  }, [lines])

  const value = useMemo<CartValue>(() => {
    const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0)
    return {
      lines,
      itemCount,
      estimatedSubtotal: itemCount * PRODUCT.displayPrice,
      add: (productId, quantity) => dispatch({ type: 'add', productId, quantity }),
      setQuantity: (productId, quantity) => dispatch({ type: 'set', productId, quantity }),
      remove: (productId) => dispatch({ type: 'remove', productId }),
      clear: () => dispatch({ type: 'clear' }),
    }
  }, [lines])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
