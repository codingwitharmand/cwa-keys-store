import { LoopVideo } from './LoopVideo'
import { ResponsiveImage } from './ResponsiveImage'
import { Reveal } from './Reveal'

export function Workspace() {
  return (
    <section id="workspace" className="scroll-mt-20 px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 md:grid-cols-12 md:gap-6">
        <Reveal className="md:col-span-5 md:pr-12">
          <p className="eyebrow">03 — The workspace</p>
          <h2 className="display mt-5 text-[clamp(2.5rem,5.5vw,5rem)]">
            Small footprint.
            <br />
            <span className="text-mute">Room to think.</span>
          </h2>
          <p className="mt-8 max-w-md leading-relaxed text-soft">
            The 65% layout drops the number pad and the function row but keeps the arrow keys and a column for Del,
            PgUp, PgDn and End. That leaves more desk for the mouse, the notebook and the coffee.
          </p>
        </Reveal>

        <div className="grid grid-cols-5 gap-4 md:col-span-7 md:gap-6">
          <Reveal className="col-span-3 self-end">
            <div className="overflow-hidden rounded-2xl border border-line">
              <ResponsiveImage
                name="cwa-keys-developer-workspace"
                alt="The keyboard on a dark desk mat in front of a monitor with code, beside a mouse, a mug and a plant"
                sizes="(min-width: 768px) 35vw, 60vw"
                className="aspect-[4/5] w-full object-cover object-[45%_center]"
              />
            </div>
          </Reveal>
          <Reveal className="col-span-2" delay={150}>
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              <LoopVideo
                name="developer-demo"
                label="Hands typing on the keyboard at a desk, a code editor on the monitor behind"
                className="aspect-[9/16] w-full object-cover"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
