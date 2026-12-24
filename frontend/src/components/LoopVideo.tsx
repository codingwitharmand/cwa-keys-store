import { useEffect, useRef } from 'react'

interface Props {
  name: string
  label: string
  className?: string
}

/** Silent looping clip that only plays while it is on screen. */
export function LoopVideo({ name, label, className = '' }: Props) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { threshold: 0.25 },
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      className={className}
      poster={`/assets/videos/${name}-poster.webp`}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    >
      <source src={`/assets/videos/${name}.mp4`} type="video/mp4" />
    </video>
  )
}
