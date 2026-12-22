import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { content, type Content, type Lang } from '../data/content'
import { ui } from '../data/ui'

export type Mode = 'modern' | 'terminal'

const LANG_KEY = 'portfolio:lang'
const MODE_KEY = 'portfolio:mode'

function initialLang(): Lang {
  const param = new URLSearchParams(location.search).get('lang')
  if (param === 'es' || param === 'en') return param
  const saved = localStorage.getItem(LANG_KEY)
  if (saved === 'es' || saved === 'en') return saved
  return navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en'
}

function initialMode(): Mode {
  const param = new URLSearchParams(location.search).get('mode')
  if (param === 'modern' || param === 'terminal') return param
  return localStorage.getItem(MODE_KEY) === 'terminal' ? 'terminal' : 'modern'
}

type Prefs = {
  lang: Lang
  mode: Mode
  setLang: (lang: Lang) => void
  setMode: (mode: Mode) => void
  /** Modo al que se está cambiando (mientras dura la transición). */
  switchingTo: Mode | null
  /** Animación de cambio de idioma en curso. */
  langFx: LangFx | null
  c: Content
  t: (typeof ui)[Lang]
}

export type LangFx = { id: number; from: Lang; to: Lang; mode: Mode }

type ViewTransitionDoc = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } }

const PrefsContext = createContext<Prefs | null>(null)

const TITLES: Record<Lang, string> = {
  es: 'Juan Camilo Barranco · Desarrollador Backend Java',
  en: 'Juan Camilo Barranco · Java Backend Developer',
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const [mode, setModeState] = useState<Mode>(initialMode)
  const [switchingTo, setSwitchingTo] = useState<Mode | null>(null)
  const [langFx, setLangFx] = useState<LangFx | null>(null)
  const fxId = useRef(0)
  const fxTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang)
    document.documentElement.lang = lang
    document.title = TITLES[lang]
  }, [lang])

  useEffect(() => {
    localStorage.setItem(MODE_KEY, mode)
    document.documentElement.dataset.mode = mode
    // En la terminal, este color lo pone el tema elegido (applyTheme).
    if (mode === 'modern') document.querySelector('meta[name="theme-color"]')?.setAttribute('content', '#1b2a44')
  }, [mode])

  const setMode = useCallback(
    (next: Mode) => {
      if (next === mode || switchingTo) return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) {
        setModeState(next)
        window.scrollTo({ top: 0, behavior: 'instant' })
        return
      }
      // La pantalla se "apaga", se cambia el modo a mitad de la animación y vuelve a encender.
      setSwitchingTo(next)
      window.setTimeout(() => {
        setModeState(next)
        window.scrollTo({ top: 0, behavior: 'instant' })
      }, 380)
      window.setTimeout(() => setSwitchingTo(null), 900)
    },
    [mode, switchingTo],
  )

  const setLang = useCallback(
    (next: Lang) => {
      if (next === lang) return
      const doc = document as ViewTransitionDoc
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce || !doc.startViewTransition) {
        setLangState(next)
        return
      }
      const fx: LangFx = { id: ++fxId.current, from: lang, to: next, mode }
      const root = document.documentElement
      root.dataset.langSwitch = mode
      // El navegador toma una foto de la página, se cambia el idioma y se anima de la foto vieja a la nueva.
      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setLangState(next)
          setLangFx(fx)
        })
      })
      transition.finished.finally(() => {
        if (fxId.current === fx.id) delete root.dataset.langSwitch
      })
      window.clearTimeout(fxTimer.current)
      fxTimer.current = window.setTimeout(() => setLangFx(null), 1200)
    },
    [lang, mode],
  )

  const value = useMemo<Prefs>(
    () => ({ lang, mode, setLang, setMode, switchingTo, langFx, c: content[lang], t: ui[lang] }),
    [lang, mode, setLang, setMode, switchingTo, langFx],
  )

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  const ctx = useContext(PrefsContext)
  if (!ctx) throw new Error('usePrefs fuera de PrefsProvider')
  return ctx
}
