import type { OrderConfirmation } from '../lib/api'
import { formatMoney } from '../lib/format'
import { PRODUCT } from '../lib/product'

export function Confirmation({ order, onContinue }: { order: OrderConfirmation; onContinue: () => void }) {
  const currency = order.currency ?? PRODUCT.currency

  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 md:px-10 md:pb-40 md:pt-40">
      <div className="flex animate-fade-up items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-ink" aria-hidden>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <p className="eyebrow text-white">Order received</p>
      </div>

      <h1 className="display mt-8 max-w-[14ch] animate-fade-up text-[clamp(3rem,8vw,7.5rem)] [animation-delay:150ms]">
        Thank you, <span className="text-accent">{order.customerName.split(' ')[0]}.</span>
      </h1>
      <p className="mt-8 max-w-xl animate-fade-up text-lg leading-relaxed text-soft [animation-delay:300ms]">
        Your order has been recorded. No payment was taken: this is a demonstration store.
      </p>

      <div className="mt-14 grid animate-fade-up gap-4 [animation-delay:450ms] md:grid-cols-3 md:gap-6">
        <Card label="Order reference">
          <p className="break-all font-mono text-xl font-bold">{order.orderId ?? '—'}</p>
          {order.status && <p className="mt-2 font-mono text-xs uppercase text-mute">{order.status}</p>}
        </Card>
        <Card label="Total">
          {order.total !== undefined ? (
            <p className="font-mono text-xl font-bold tabular-nums">{formatMoney(order.total, currency)}</p>
          ) : (
            <p className="text-soft">Not returned by the server</p>
          )}
          <p className="mt-2 text-xs text-mute">
            {order.quantity} × {PRODUCT.name}
            {order.unitPrice !== undefined && ` at ${formatMoney(order.unitPrice, currency)}`}
          </p>
        </Card>
        <Card label="Delivering to">
          <p className="font-medium">{order.customerName}</p>
          <p className="mt-1 text-sm text-soft">{order.email}</p>
          <p className="mt-3 whitespace-pre-line text-sm text-soft">{order.deliveryAddress}</p>
        </Card>
      </div>

      <button type="button" onClick={onContinue} className="btn-ghost mt-14">
        ← Back to the store
      </button>
    </section>
  )
}

function Card({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-6 md:p-8">
      <p className="eyebrow mb-5">{label}</p>
      {children}
    </div>
  )
}
