import { useEffect, useState } from 'react'
import { useCart } from '../cart/useCart'

interface Props {
  onOpenCart: () => void
  onHome: () => void
  showSectionLinks: boolean
}

const LINKS = [
  { href: '#film', label: 'Film' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#workspace', label: 'Workspace' },
  { href: '#buy', label: 'Buy' },
]

export function Nav({ onOpenCart, onHome, showSectionLinks }: Props) {
  const { itemCount } = useCart()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ease-out-soft ${
        scrolled ? 'border-b border-line bg-ink/75 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:h-20 md:px-10">
        <button type="button" onClick={onHome} className="group flex items-baseline gap-2" aria-label="CWA-KEYS home">
          <span className="font-mono text-[15px] font-bold tracking-tight">CWA-KEYS</span>
          <span className="h-[2px] w-5 bg-accent transition-all duration-500 group-hover:w-8" />
        </button>

        {showSectionLinks && (
          <ul className="hidden items-center gap-10 md:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="eyebrow text-soft transition hover:text-white">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onOpenCart}
          className="group relative flex items-center gap-3 rounded-full border border-white/10 py-2 pl-4 pr-2 transition hover:border-white/30"
          aria-label={`Open cart, ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
        >
          <span className="eyebrow text-soft group-hover:text-white">Cart</span>
          {/* Keyed on the count so the pulse replays whenever it changes. */}
          <span
            key={itemCount}
            className={`flex h-7 min-w-7 items-center justify-center rounded-full px-2 font-mono text-xs font-bold tabular-nums transition-all duration-300 ${
              itemCount > 0 ? 'bg-accent text-ink' : 'bg-white/10 text-soft'
            } ${itemCount > 0 ? 'animate-cart-bump' : ''}`}
          >
            {itemCount}
          </span>
        </button>
      </nav>
    </header>
  )
}
