import { useRef, useState } from 'react'
import { Reveal } from './Reveal'

export function Commercial() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)

  const play = () => {
    const video = videoRef.current
    if (!video) return
    setStarted(true)
    video.play().catch(() => setStarted(false))
  }

  return (
    <section id="film" className="scroll-mt-20 px-5 py-24 md:px-10 md:py-40">
      <div className="mx-auto max-w-[1440px]">
        <Reveal className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">01 — The film</p>
            <h2 className="display mt-5 text-[clamp(2.5rem,6vw,5.5rem)]">
              Fifteen seconds
              <br />
              <span className="text-mute">in the dark.</span>
            </h2>
          </div>
          <p className="max-w-sm text-soft">The Developer Edition commercial. Turn the sound on.</p>
        </Reveal>

        <Reveal className="relative overflow-hidden rounded-2xl border border-line bg-surface md:rounded-3xl">
          <video
            ref={videoRef}
            className="aspect-video w-full bg-black object-cover"
            poster="/assets/videos/cwa-keys-commercial-poster.webp"
            preload="none"
            playsInline
            controls={started}
            onEnded={() => setStarted(false)}
          >
            <source src="/assets/videos/cwa-keys-commercial.mp4" type="video/mp4" />
          </video>

          {!started && (
            <button
              type="button"
              onClick={play}
              aria-label="Play the CWA-KEYS commercial"
              className="group absolute inset-0 flex items-center justify-center bg-ink/30 transition duration-500 hover:bg-ink/10"
            >
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-accent text-ink shadow-[0_0_60px_-10px] shadow-accent transition duration-500 ease-out-soft group-hover:scale-110 md:h-28 md:w-28">
                <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 md:h-9 md:w-9" fill="currentColor" aria-hidden>
                  <path d="M7 4.5v15l13-7.5z" />
                </svg>
              </span>
              <span className="eyebrow absolute bottom-6 left-6 text-white/80">Play · 0:15</span>
            </button>
          )}
        </Reveal>
      </div>
    </section>
  )
}
