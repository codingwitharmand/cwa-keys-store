import { useCallback, useEffect, useState } from 'react'
import { LoopVideo } from './LoopVideo'
import { ResponsiveImage } from './ResponsiveImage'
import { Reveal } from './Reveal'

const SHOTS = [
  {
    name: 'cwa-keys-catalog-white',
    alt: 'The full CWA-KEYS keyboard photographed from above on a white background, showing the complete 65% AZERTY layout',
    caption: 'The full layout',
  },
  {
    name: 'cwa-keys-macro-keycaps',
    alt: 'Macro view of the Esc, CapsLk, Shift and Ctrl keycaps with their white legends',
    caption: 'Legends, up close',
  },
] as const

export function Gallery() {
  const [open, setOpen] = useState<number | null>(null)
  const close = useCallback(() => setOpen(null), [])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') setOpen((i) => (i === null ? i : (i + 1) % SHOTS.length))
      if (e.key === 'ArrowLeft') setOpen((i) => (i === null ? i : (i - 1 + SHOTS.length) % SHOTS.length))
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, close])

  return (
    <section id="gallery" className="scroll-mt-20 px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <Reveal className="mb-12 md:mb-16">
          <p className="eyebrow">02 — Gallery</p>
          <h2 className="display mt-5 text-[clamp(2.5rem,6vw,5.5rem)]">
            Every key, <span className="text-mute">in its place.</span>
          </h2>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-12 md:gap-6">
          <Reveal className="md:col-span-12">
            <Shot index={0} onOpen={setOpen} sizes="(min-width: 1440px) 1392px, 100vw" />
          </Reveal>
          <Reveal className="md:col-span-8">
            <Shot index={1} onOpen={setOpen} sizes="(min-width: 768px) 66vw, 100vw" tall />
          </Reveal>
          <Reveal className="md:col-span-4" delay={120}>
            <figure className="relative h-full overflow-hidden rounded-2xl border border-line bg-surface">
              <LoopVideo
                name="product-teaser"
                label="Slow camera move across the Esc, 1, 2 and A keycaps against an orange backdrop"
                className="aspect-[9/16] h-full w-full object-cover md:aspect-auto"
              />
              <figcaption className="eyebrow absolute bottom-5 left-5 text-white/80">In motion</figcaption>
            </figure>
          </Reveal>
        </div>
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={SHOTS[open].caption}
          className="fixed inset-0 z-50 flex animate-fade-up items-center justify-center bg-ink/95 p-4 backdrop-blur md:p-12 [animation-duration:400ms]"
          onClick={close}
        >
          <ResponsiveImage
            name={SHOTS[open].name}
            alt={SHOTS[open].alt}
            className="max-h-full max-w-full rounded-xl object-contain"
          />
          <button
            type="button"
            onClick={close}
            className="eyebrow absolute right-5 top-5 rounded-full border border-white/20 px-4 py-2 text-white hover:border-white/50"
            autoFocus
          >
            Close · Esc
          </button>
        </div>
      )}
    </section>
  )
}

function Shot({
  index,
  onOpen,
  sizes,
  tall = false,
}: {
  index: number
  onOpen: (i: number) => void
  sizes: string
  tall?: boolean
}) {
  const shot = SHOTS[index]
  return (
    <figure className="group relative overflow-hidden rounded-2xl border border-line bg-surface">
      <button type="button" onClick={() => onOpen(index)} className="block w-full" aria-label={`Enlarge: ${shot.caption}`}>
        <ResponsiveImage
          name={shot.name}
          alt={shot.alt}
          sizes={sizes}
          className={`w-full object-cover transition duration-[1.4s] ease-out-soft group-hover:scale-[1.03] ${
            tall ? 'aspect-[4/3] md:aspect-[16/10]' : 'aspect-[16/10] md:aspect-[16/8]'
          }`}
        />
      </button>
      <figcaption
        className={`eyebrow pointer-events-none absolute bottom-5 left-5 ${index === 0 ? 'text-ink/60' : 'text-white/80'}`}
      >
        {shot.caption}
      </figcaption>
    </figure>
  )
}
