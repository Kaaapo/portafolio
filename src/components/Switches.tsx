import { LayoutGrid, SquareTerminal } from 'lucide-react'
import { usePrefs, type Mode } from '../lib/prefs'
import type { Lang } from '../data/content'

const preloadTerminal = () => void import('./terminal/TerminalView')

type Variant = 'modern' | 'terminal'

/** Selector de modo (moderno / terminal) y de idioma (ES / EN). */
export function Switches({ variant, compact = false }: { variant: Variant; compact?: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <ModeSwitch variant={variant} compact={compact} />
      <LangSwitch variant={variant} />
    </div>
  )
}

export function ModeSwitch({ variant, compact }: { variant: Variant; compact?: boolean }) {
  const { mode, setMode, t } = usePrefs()
  const options: { id: Mode; label: string; Icon: typeof LayoutGrid }[] = [
    { id: 'modern', label: t.mode.modern, Icon: LayoutGrid },
    { id: 'terminal', label: t.mode.terminal, Icon: SquareTerminal },
  ]

  if (variant === 'terminal') {
    return (
      <div role="group" aria-label={t.mode.label} className="flex items-center font-mono text-xs">
        <span className="text-term-dim">[</span>
        {options.map((o, i) => (
          <span key={o.id} className="flex items-center">
            {i > 0 && <span className="px-1 text-term-dim">|</span>}
            <button
              type="button"
              aria-pressed={mode === o.id}
              onClick={() => setMode(o.id)}
              className={`cursor-pointer px-0.5 transition-colors ${mode === o.id ? 'text-term-green crt-glow' : 'text-term-dim hover:text-term-text'}`}
            >
              {o.id === 'modern' ? 'gui' : 'tty'}
              <span className="sr-only"> ({o.label})</span>
            </button>
          </span>
        ))}
        <span className="text-term-dim">]</span>
      </div>
    )
  }

  return (
    <div role="group" aria-label={t.mode.label} className="relative flex rounded-full border border-white/10 bg-white/[0.03] p-0.5 text-xs">
      <span
        aria-hidden="true"
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white/10 transition-transform duration-300 ${mode === 'terminal' ? 'translate-x-full' : ''}`}
      />
      {options.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          aria-pressed={mode === id}
          title={label}
          onClick={() => setMode(id)}
          onMouseEnter={id === 'terminal' ? preloadTerminal : undefined}
          onFocus={id === 'terminal' ? preloadTerminal : undefined}
          className={`relative z-10 flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 transition-colors ${mode === id ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
        >
          <Icon className="size-3.5" aria-hidden="true" />
          <span className={compact ? 'sr-only' : 'hidden sm:inline'}>{label}</span>
        </button>
      ))}
    </div>
  )
}

export function LangSwitch({ variant }: { variant: Variant }) {
  const { lang, setLang, t } = usePrefs()
  const langs: Lang[] = ['es', 'en']

  if (variant === 'terminal') {
    return (
      <div role="group" aria-label={t.lang.label} className="flex items-center font-mono text-xs">
        <span className="text-term-dim">[</span>
        {langs.map((l, i) => (
          <span key={l} className="flex items-center">
            {i > 0 && <span className="px-1 text-term-dim">|</span>}
            <button
              type="button"
              aria-pressed={lang === l}
              onClick={() => setLang(l)}
              className={`cursor-pointer px-0.5 uppercase transition-colors ${lang === l ? 'text-term-yellow' : 'text-term-dim hover:text-term-text'}`}
            >
              {l}
            </button>
          </span>
        ))}
        <span className="text-term-dim">]</span>
      </div>
    )
  }

  return (
    <div role="group" aria-label={t.lang.label} className="relative flex rounded-full border border-white/10 bg-white/[0.03] p-0.5 text-xs font-medium">
      <span
        aria-hidden="true"
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full bg-white/10 transition-transform duration-300 ${lang === 'en' ? 'translate-x-full' : ''}`}
      />
      {langs.map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={`relative z-10 flex-1 cursor-pointer rounded-full px-2.5 py-1.5 uppercase transition-colors ${lang === l ? 'text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
        >
          {l}
        </button>
      ))}
    </div>
  )
}
