import { useEffect, useRef } from 'react'
import { useCart } from '../cart/useCart'
import { formatMoney } from '../lib/format'
import { PRODUCT } from '../lib/product'
import { QuantitySelector } from './QuantitySelector'

interface Props {
  open: boolean
  onClose: () => void
  onCheckout: () => void
}

export function CartDrawer({ open, onClose, onCheckout }: Props) {
  const { lines, estimatedSubtotal, setQuantity, remove } = useCart()
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <div className={`fixed inset-0 z-50 ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-ink/70 backdrop-blur-sm transition-opacity duration-500 ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        inert={!open}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-surface transition-transform duration-500 ease-out-soft ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="eyebrow text-white">Your cart</h2>
          <button ref={closeRef} type="button" onClick={onClose} className="eyebrow text-soft hover:text-white">
            Close
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
            <p className="display text-4xl text-mute">Nothing here yet.</p>
            <a href="#buy" onClick={onClose} className="btn-ghost">
              Shop the Developer Edition
            </a>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {lines.map((line) => (
                <li key={line.productId} className="flex gap-4 py-6">
                  <img
                    src="/assets/images/cwa-keys-catalog-white-960.webp"
                    alt=""
                    className="h-20 w-28 shrink-0 rounded-lg bg-white object-cover"
                  />
                  <div className="flex flex-1 flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium leading-tight">{PRODUCT.name}</p>
                        <p className="mt-1 font-mono text-xs text-mute">{formatMoney(PRODUCT.displayPrice)} each</p>
                      </div>
                      <p className="font-mono text-sm tabular-nums">
                        {formatMoney(PRODUCT.displayPrice * line.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <QuantitySelector
                        size="sm"
                        value={line.quantity}
                        onChange={(q) => setQuantity(line.productId, q)}
                      />
                      <button
                        type="button"
                        onClick={() => remove(line.productId)}
                        className="text-xs text-mute underline-offset-4 hover:text-white hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line px-6 py-6">
              <div className="flex items-baseline justify-between">
                <span className="text-soft">Estimated subtotal</span>
                <span className="font-mono text-xl font-bold tabular-nums">{formatMoney(estimatedSubtotal)}</span>
              </div>
              <p className="mt-2 text-xs text-mute">The final total is calculated by our server when you place the order.</p>
              <button type="button" onClick={onCheckout} className="btn-primary mt-6 w-full">
                Checkout <span aria-hidden>→</span>
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
