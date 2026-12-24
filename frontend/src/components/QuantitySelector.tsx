import { PRODUCT } from '../lib/product'

interface Props {
  value: number
  onChange: (value: number) => void
  size?: 'md' | 'sm'
  label?: string
}

export function QuantitySelector({ value, onChange, size = 'md', label = 'Quantity' }: Props) {
  const min = 1
  const max = PRODUCT.maxQuantity
  const box = size === 'md' ? 'h-14' : 'h-10'
  const btn = size === 'md' ? 'w-12 text-lg' : 'w-9 text-base'

  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex ${box} items-stretch rounded-full border border-white/15 bg-white/[0.02]`}
    >
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease quantity"
        className={`${btn} rounded-l-full text-soft transition hover:text-white disabled:opacity-30`}
      >
        −
      </button>
      <output
        aria-live="polite"
        className="flex min-w-10 items-center justify-center font-mono text-sm tabular-nums text-white"
      >
        {value}
      </output>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase quantity"
        className={`${btn} rounded-r-full text-soft transition hover:text-white disabled:opacity-30`}
      >
        +
      </button>
    </div>
  )
}
