import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import type { Method } from '../../data/flows'

export const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'
export const strong = 'font-semibold text-ink'

/** Aparece con una animación suave al entrar en pantalla. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      // El margen de arriba incluye lo que quedó atrás al saltar a otra sección desde el menú.
      { rootMargin: '100000px 0px -6% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ '--delay': `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  )
}

const METHOD_STYLE: Record<Method, string> = {
  GET: 'bg-sky text-sky-ink',
  POST: 'bg-mint text-mint-ink',
  MOCK: 'bg-lilac text-lilac-ink',
  PUSH: 'bg-peach text-peach-ink',
  JOB: 'bg-peach text-peach-ink',
}

/** Etiqueta de método HTTP, con los colores de una documentación de API. */
export function MethodBadge({ method }: { method: Method }) {
  return <span className={`inline-flex shrink-0 items-center rounded px-1.5 py-0.5 font-mono text-[11px] leading-4 font-bold ${METHOD_STYLE[method]}`}>{method}</span>
}

export function SectionHeading({ method = 'GET', path, title, subtitle }: { method?: Method; path: string; title: string; subtitle?: string }) {
  return (
    <Reveal className="mb-10 sm:mb-12">
      <p className="mb-4 flex items-center gap-2 font-mono text-[13px] text-mute">
        <MethodBadge method={method} />
        /api/v1/{path}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-ink sm:text-[2.6rem] sm:leading-tight">{title}</h2>
      {subtitle && <p className="mt-3 max-w-xl text-lg text-body">{subtitle}</p>}
    </Reveal>
  )
}

export function Chip({ children, tone = 'default' }: { children: ReactNode; tone?: 'default' | 'mint' }) {
  return (
    <span className={`inline-flex items-center rounded px-2 py-0.5 font-mono text-xs leading-5 ${tone === 'mint' ? 'bg-mint font-semibold text-mint-ink' : 'border border-line bg-surface text-body'}`}>
      {children}
    </span>
  )
}

export function BulletList({ items, render, className = '' }: { items: string[]; render: (text: string) => ReactNode; className?: string }) {
  return (
    <ul className={className}>
      {items.map((b, i) => (
        <li key={i} className="flex gap-3 leading-relaxed text-body">
          <span className="mt-[0.6em] size-1.5 shrink-0 bg-accent" aria-hidden="true" />
          <span>{render(b)}</span>
        </li>
      ))}
    </ul>
  )
}
