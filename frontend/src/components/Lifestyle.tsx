import { ResponsiveImage } from './ResponsiveImage'
import { Reveal } from './Reveal'

export function Lifestyle() {
  return (
    <section className="relative isolate overflow-hidden">
      <ResponsiveImage
        name="cwa-keys-lifestyle-late-night"
        alt="Hands typing on the CWA-KEYS keyboard late at night, lit by a desk lamp and a monitor full of code"
        className="absolute inset-0 -z-10 h-full w-full object-cover object-[30%_center]"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-l from-ink via-ink/70 to-ink/0" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-ink to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink to-transparent" />

      <div className="mx-auto flex min-h-[80svh] max-w-[1440px] items-center justify-end px-5 py-32 md:min-h-[95svh] md:px-10">
        <Reveal className="max-w-xl">
          <p className="eyebrow">04 — After hours</p>
          <h2 className="display mt-5 text-[clamp(2.75rem,6.5vw,6rem)]">
            The last commit
            <br />
            <span className="text-accent">of the night.</span>
          </h2>
          <p className="mt-8 max-w-md leading-relaxed text-soft">
            White legends on black keycaps, under a desk lamp and the glow of the editor.
          </p>
        </Reveal>
      </div>
    </section>
  )
}
