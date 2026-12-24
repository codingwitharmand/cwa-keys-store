import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useCart } from '../cart/useCart'
import { OrderError, submitOrder, type CustomerDetails, type OrderConfirmation } from '../lib/api'
import { formatMoney } from '../lib/format'
import { PRODUCT } from '../lib/product'
import { QuantitySelector } from './QuantitySelector'

interface Props {
  onBack: () => void
  onConfirmed: (confirmation: OrderConfirmation) => void
}

type Field = keyof CustomerDetails
type Errors = Partial<Record<Field, string>>

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values: CustomerDetails): Errors {
  const errors: Errors = {}
  if (values.customerName.trim().length < 2) errors.customerName = 'Enter your full name.'
  if (!EMAIL.test(values.email.trim())) errors.email = 'Enter a valid email address.'
  if (values.deliveryAddress.trim().length < 10) errors.deliveryAddress = 'Enter a full delivery address.'
  return errors
}

const FIELDS: { name: Field; label: string; type: string; autoComplete: string; placeholder: string }[] = [
  { name: 'customerName', label: 'Full name', type: 'text', autoComplete: 'name', placeholder: 'Ada Lovelace' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', placeholder: 'ada@example.com' },
]

export function Checkout({ onBack, onConfirmed }: Props) {
  const { lines, setQuantity, estimatedSubtotal, clear } = useCart()
  const line = lines.find((l) => l.productId === PRODUCT.id)
  const [values, setValues] = useState<CustomerDetails>({ customerName: '', email: '', deliveryAddress: '' })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  const update = (name: Field, value: string) => {
    setValues((v) => ({ ...v, [name]: value }))
    if (errors[name]) setErrors((e) => ({ ...e, [name]: undefined }))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!line || submitting) return
    const found = validate(values)
    setErrors(found)
    setFormError(null)
    const firstInvalid = (Object.keys(found) as Field[])[0]
    if (firstInvalid) {
      document.getElementById(`field-${firstInvalid}`)?.focus()
      return
    }

    setSubmitting(true)
    abortRef.current = new AbortController()
    try {
      const confirmation = await submitOrder(
        {
          customerName: values.customerName.trim(),
          email: values.email.trim(),
          deliveryAddress: values.deliveryAddress.trim(),
          productId: line.productId,
          quantity: line.quantity,
        },
        abortRef.current.signal,
      )
      clear()
      onConfirmed(confirmation)
    } catch (error) {
      if ((error as Error).name === 'AbortError') return
      if (error instanceof OrderError) {
        const fieldErrors: Errors = {}
        for (const key of ['customerName', 'email', 'deliveryAddress'] as Field[]) {
          if (error.fieldErrors[key]) fieldErrors[key] = error.fieldErrors[key]
        }
        setErrors(fieldErrors)
        const otherErrors = Object.entries(error.fieldErrors)
          .filter(([key]) => !(key in fieldErrors))
          .map(([, message]) => message)
        setFormError([error.message, ...otherErrors].join(' '))
      } else {
        setFormError('Something went wrong. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!line) {
    return (
      <section className="mx-auto flex min-h-[80svh] max-w-[1440px] flex-col items-start justify-center px-5 pt-28 md:px-10">
        <p className="eyebrow">Checkout</p>
        <h1 className="display mt-5 text-[clamp(2.5rem,6vw,5rem)]">Your cart is empty.</h1>
        <button type="button" onClick={onBack} className="btn-primary mt-10">
          ← Back to the store
        </button>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-24 pt-28 md:px-10 md:pb-40 md:pt-36">
      <button type="button" onClick={onBack} className="eyebrow text-soft hover:text-white">
        ← Back to the store
      </button>
      <h1 className="display mt-8 animate-fade-up text-[clamp(3rem,8vw,7rem)]">Checkout.</h1>

      <div className="mt-12 grid gap-10 md:mt-16 md:grid-cols-12 md:gap-16">
        <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-8 md:col-span-7">
          <fieldset className="flex flex-col gap-6" disabled={submitting}>
            <legend className="eyebrow mb-6">Contact & delivery</legend>
            {FIELDS.map((f) => (
              <div key={f.name}>
                <label htmlFor={`field-${f.name}`} className="mb-2 block text-sm text-soft">
                  {f.label}
                </label>
                <input
                  id={`field-${f.name}`}
                  name={f.name}
                  type={f.type}
                  autoComplete={f.autoComplete}
                  placeholder={f.placeholder}
                  value={values[f.name]}
                  onChange={(e) => update(f.name, e.target.value)}
                  aria-invalid={Boolean(errors[f.name])}
                  aria-describedby={errors[f.name] ? `error-${f.name}` : undefined}
                  className={`field ${errors[f.name] ? 'border-accent' : ''}`}
                />
                {errors[f.name] && (
                  <p id={`error-${f.name}`} className="mt-2 text-sm text-accent">
                    {errors[f.name]}
                  </p>
                )}
              </div>
            ))}
            <div>
              <label htmlFor="field-deliveryAddress" className="mb-2 block text-sm text-soft">
                Delivery address
              </label>
              <textarea
                id="field-deliveryAddress"
                name="deliveryAddress"
                rows={4}
                autoComplete="street-address"
                placeholder={'12 Rue de la Paix\n75002 Paris\nFrance'}
                value={values.deliveryAddress}
                onChange={(e) => update('deliveryAddress', e.target.value)}
                aria-invalid={Boolean(errors.deliveryAddress)}
                aria-describedby={errors.deliveryAddress ? 'error-deliveryAddress' : undefined}
                className={`field resize-none ${errors.deliveryAddress ? 'border-accent' : ''}`}
              />
              {errors.deliveryAddress && (
                <p id="error-deliveryAddress" className="mt-2 text-sm text-accent">
                  {errors.deliveryAddress}
                </p>
              )}
            </div>
          </fieldset>

          {formError && (
            <div role="alert" className="rounded-xl border border-accent/40 bg-accent/10 px-5 py-4 text-sm text-white">
              {formError}
            </div>
          )}

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <button type="submit" disabled={submitting} className="btn-primary sm:min-w-64">
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" aria-hidden />
                  Placing order…
                </>
              ) : (
                <>
                  Place order <span aria-hidden>→</span>
                </>
              )}
            </button>
            <p className="text-xs leading-relaxed text-mute">No payment is taken. This is a demonstration store.</p>
          </div>
        </form>

        <aside className="md:col-span-5">
          <div className="rounded-2xl border border-line bg-surface p-6 md:sticky md:top-28 md:p-8">
            <h2 className="eyebrow">Order summary</h2>
            <div className="mt-6 overflow-hidden rounded-xl bg-white">
              <img
                src="/assets/images/cwa-keys-catalog-white-960.webp"
                alt="CWA-KEYS Developer Edition"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
            <div className="mt-6 flex items-start justify-between gap-4">
              <div>
                <p className="font-medium">{PRODUCT.name}</p>
                <p className="mt-1 font-mono text-xs text-mute">{PRODUCT.id}</p>
              </div>
              <p className="font-mono text-sm tabular-nums text-soft">{formatMoney(PRODUCT.displayPrice)}</p>
            </div>
            <div className="mt-6">
              <QuantitySelector
                size="sm"
                value={line.quantity}
                onChange={(q) => setQuantity(line.productId, q)}
              />
            </div>
            <div className="mt-8 flex items-baseline justify-between border-t border-line pt-6">
              <span className="text-soft">Estimated total</span>
              <span className="font-mono text-2xl font-bold tabular-nums">{formatMoney(estimatedSubtotal)}</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-mute">
              Shown for reference. Our server sets the price and calculates the order total, which appears on your
              confirmation.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
