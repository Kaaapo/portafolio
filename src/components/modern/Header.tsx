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
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTION_IDS.forEach((id) => {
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
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || open ? 'border-b border-white/[0.06] bg-zinc-950/75 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <a href="#top" className="group flex items-center gap-2 font-mono text-sm text-white" aria-label={c.name}>
          <span className="grid size-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04] text-emerald-400 transition-colors group-hover:border-emerald-400/40">
            &gt;_
          </span>
          <span className="hidden sm:inline">
            juan<span className="text-zinc-500">camilo</span>
          </span>
        </a>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {SECTION_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                active === id ? 'bg-white/[0.06] text-white' : 'text-zinc-400 hover:text-white'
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
            className="grid size-9 cursor-pointer place-items-center rounded-full border border-white/10 text-zinc-300 lg:hidden"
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
        <nav id="mobile-nav" className="border-t border-white/[0.06] px-5 pt-2 pb-5 lg:hidden" aria-label="Principal">
          {SECTION_IDS.map((id) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between border-b border-white/[0.05] py-3.5 text-zinc-200"
            >
              {t.nav[id]}
              <span className="font-mono text-xs text-zinc-600">#{id}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  )
}
