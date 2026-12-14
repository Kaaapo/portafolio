import { usePrefs } from '../lib/prefs'

const NAMES = { es: 'Español', en: 'English' } as const
const LOCALES = { es: 'es_CO.UTF-8', en: 'en_US.UTF-8' } as const

/** Capa decorativa que acompaña el cambio de idioma (barrido de luz + etiqueta). */
export function LangFxOverlay() {
  const { langFx } = usePrefs()
  if (!langFx) return null

  if (langFx.mode === 'terminal') {
    return (
      <div key={langFx.id} className="lang-fx lang-fx-terminal" aria-hidden="true">
        <div className="lang-fx-scan" />
        <div className="lang-fx-cmd font-mono">
          <span className="text-term-green">$</span> export LANG=<span className="text-term-yellow">{LOCALES[langFx.to]}</span>
          <span className="animate-blink ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] bg-term-green" />
        </div>
      </div>
    )
  }

  return (
    <div key={langFx.id} className="lang-fx lang-fx-modern" aria-hidden="true">
      <div className="lang-fx-sweep" />
      <div className="lang-fx-chip">
        <span className="lang-fx-code lang-fx-from">{langFx.from.toUpperCase()}</span>
        <svg viewBox="0 0 24 24" className="size-4 text-emerald-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
        <span className="lang-fx-code lang-fx-to">{langFx.to.toUpperCase()}</span>
        <span className="lang-fx-name">{NAMES[langFx.to]}</span>
      </div>
    </div>
  )
}
