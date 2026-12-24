import { useCallback, useEffect, useState } from 'react'
import { useCart } from './cart/useCart'
import { CartDrawer } from './components/CartDrawer'
import { Checkout } from './components/Checkout'
import { Commercial } from './components/Commercial'
import { Confirmation } from './components/Confirmation'
import { Footer } from './components/Footer'
import { Gallery } from './components/Gallery'
import { Hero } from './components/Hero'
import { Lifestyle } from './components/Lifestyle'
import { Nav } from './components/Nav'
import { Purchase } from './components/Purchase'
import { Workspace } from './components/Workspace'
import type { OrderConfirmation } from './lib/api'
import { PRODUCT } from './lib/product'

type View = { name: 'store' } | { name: 'checkout' } | { name: 'confirmation'; order: OrderConfirmation }

export default function App() {
  const { add } = useCart()
  const [view, setView] = useState<View>({ name: 'store' })
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [view.name])

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])
  const goStore = useCallback(() => setView({ name: 'store' }), [])

  const quickAdd = () => {
    add(PRODUCT.id, 1)
    setCartOpen(true)
  }

  return (
    <>
      <Nav onOpenCart={openCart} onHome={goStore} showSectionLinks={view.name === 'store'} />

      <main>
        {view.name === 'store' && (
          <>
            <Hero onAddToCart={quickAdd} />
            <Commercial />
            <Gallery />
            <Workspace />
            <Lifestyle />
            <Purchase onAdded={openCart} />
          </>
        )}
        {view.name === 'checkout' && (
          <Checkout onBack={goStore} onConfirmed={(order) => setView({ name: 'confirmation', order })} />
        )}
        {view.name === 'confirmation' && <Confirmation order={view.order} onContinue={goStore} />}
      </main>

      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={closeCart}
        onCheckout={() => {
          setCartOpen(false)
          setView({ name: 'checkout' })
        }}
      />
    </>
  )
}
