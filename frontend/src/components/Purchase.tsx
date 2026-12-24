import { useState } from 'react'
import { useCart } from '../cart/useCart'
import { formatMoney } from '../lib/format'
import { LAYOUT_FACTS, PRODUCT } from '../lib/product'
import { QuantitySelector } from './QuantitySelector'
import { ResponsiveImage } from './ResponsiveImage'
import { Reveal } from './Reveal'

export function Purchase({ onAdded }: { onAdded: () => void }) {
  const { add, lines } = useCart()
  const [quantity, setQuantity] = useState(1)
  const inCart = lines.find((l) => l.productId === PRODUCT.id)?.quantity ?? 0
  const room = PRODUCT.maxQuantity - inCart

  const handleAdd = () => {
    add(PRODUCT.id, Math.min(quantity, room))
    setQuantity(1)
    onAdded()
  }

  return (
    <section id="buy" className="scroll-mt-20 px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1440px] gap-12 rounded-3xl border border-line bg-surface p-5 md:grid-cols-12 md:gap-10 md:p-10 lg:p-14">
        <Reveal className="md:col-span-7">
          <div className="overflow-hidden rounded-2xl bg-white">
            <ResponsiveImage
              name="cwa-keys-catalog-white"
              alt="CWA-KEYS Developer Edition, full view"
              sizes="(min-width: 768px) 55vw, 100vw"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </Reveal>

        <Reveal className="flex flex-col md:col-span-5" delay={120}>
          <p className="eyebrow">05 — Make it yours</p>
          <h2 className="display mt-5 text-[clamp(2.25rem,4vw,3.75rem)] leading-[0.95]">{PRODUCT.name}</h2>
          <p className="mt-4 font-mono text-sm text-mute">ID · {PRODUCT.id}</p>

          <dl className="mt-10 divide-y divide-line border-y border-line">
            {LAYOUT_FACTS.map((fact) => (
              <div key={fact.label} className="flex items-baseline justify-between gap-6 py-4">
                <dt className="eyebrow">{fact.label}</dt>
                <dd className="text-right text-[15px] text-soft">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 flex items-baseline justify-between">
            <span className="font-mono text-4xl font-bold tabular-nums">{formatMoney(PRODUCT.displayPrice)}</span>
            <span className="text-xs text-mute">Demonstration price</span>
          </div>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <QuantitySelector value={quantity} onChange={setQuantity} />
            <button type="button" onClick={handleAdd} disabled={room <= 0} className="btn-primary flex-1">
              {room <= 0 ? 'Cart limit reached' : `Add to cart · ${formatMoney(PRODUCT.displayPrice * Math.min(quantity, room))}`}
            </button>
          </div>

          <p className="mt-6 text-xs leading-relaxed text-mute">
            Up to {PRODUCT.maxQuantity} per order. The final price and total are confirmed by our server when you place
            the order. This is a demonstration store: no payment is taken.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
