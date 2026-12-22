import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { usePrefs } from '../../lib/prefs'
import { LangSwitch, ModeSwitch } from '../Switches'

export const SECTION_IDS = ['about', 'experience', 'projects', 'skills', 'contact'] as const

export function Header() {
  const { t, c } = usePrefs()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Resalta en el menú la sección que se está viendo.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        // Arriba del todo (#top) no se resalta ninguna.
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id === 'top' ? null : entry.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ;['top', ...SECTION_IDS].forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-200 ${
        scrolled || open ? 'border-line-strong bg-page' : 'border-transparent bg-band-sky'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-2 font-mono text-sm font-semibold text-ink" aria-label={c.name}>
          <span className="grid size-8 place-items-center rounded-lg bg-accent text-page transition-colors group-hover:bg-ink">
            &gt;_
          </span>
          <span className="hidden sm:inline">
            juan<span className="text-accent">camilo</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t.mainNav}>
          {SECTION_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? 'true' : undefined}
              className={`rounded-md px-3 py-1.5 text-[15px] font-medium transition-colors ${
                active === id ? 'bg-sky text-sky-ink' : 'text-body hover:text-ink'
              }`}
            >
              {t.nav[id]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ModeSwitch variant="modern" />
          <LangSwitch variant="modern" />
          <button
            type="button"
            className="grid size-9 cursor-pointer place-items-center rounded-lg border border-line-strong bg-surface text-ink lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.close : t.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="border-t border-line px-5 pt-2 pb-5 lg:hidden" aria-label={t.mainNav}>
          {SECTION_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-line py-3.5 font-medium text-ink last:border-b-0"
            >
              {t.nav[id]}
              <span className="font-mono text-xs text-mute">#{id}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
