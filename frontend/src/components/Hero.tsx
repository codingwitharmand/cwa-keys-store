import { formatMoney } from '../lib/format'
import { PRODUCT } from '../lib/product'
import { ResponsiveImage } from './ResponsiveImage'

export function Hero({ onAddToCart }: { onAddToCart: () => void }) {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <ResponsiveImage
          name="hero-keyboard"
          alt="CWA-KEYS Developer Edition keyboard on a dark surface, lit from the right by a warm orange glow"
          priority
          className="h-full w-full animate-hero-in object-cover object-[62%_center] md:object-center"
        />
        {/* Grades keep the headline legible over the photograph. */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/10 to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-14 pt-32 md:px-10 md:pb-20">
        <p className="eyebrow animate-fade-up [animation-delay:300ms]">
          <span className="text-accent">●</span>&nbsp;&nbsp;{PRODUCT.name}
        </p>
        <h1 className="display mt-6 max-w-[11ch] animate-fade-up text-[clamp(3.5rem,11vw,10.5rem)] [animation-delay:450ms]">
          Built for <span className="text-accent">builders.</span>
        </h1>

        <div className="mt-10 flex animate-fade-up flex-col gap-8 [animation-delay:650ms] md:mt-14 md:flex-row md:items-end md:justify-between">
          <p className="max-w-md text-base leading-relaxed text-soft md:text-lg">
            A compact 65% keyboard with a French AZERTY layout, a full arrow cluster and a dedicated navigation column.
            Black keycaps, white legends, nothing extra.
          </p>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex items-baseline gap-3 sm:mr-4">
              <span className="font-mono text-2xl font-bold tabular-nums">{formatMoney(PRODUCT.displayPrice)}</span>
            </div>
            <button type="button" onClick={onAddToCart} className="btn-primary">
              Add to cart
              <span aria-hidden>→</span>
            </button>
            <a href="#film" className="btn-ghost">
              <span aria-hidden className="text-accent">▶</span> Watch the film
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
