const WIDTHS = [960, 1600, 2400] as const

interface Props {
  /** Base name of an optimised image in /public/assets/images (without width suffix). */
  name: string
  alt: string
  sizes?: string
  className?: string
  priority?: boolean
}

/** Serves the WebP renditions produced at 960, 1600 and 2400 px wide (16:9 sources). */
export function ResponsiveImage({ name, alt, sizes = '100vw', className, priority = false }: Props) {
  const srcSet = WIDTHS.map((w) => `/assets/images/${name}-${w}.webp ${w}w`).join(', ')
  return (
    <img
      src={`/assets/images/${name}-1600.webp`}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      width={1600}
      height={904}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      className={className}
    />
  )
}
