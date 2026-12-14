import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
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
  c: Content
  t: (typeof ui)[Lang]
}

const PrefsContext = createContext<Prefs | null>(null)

const TITLES: Record<Lang, string> = {
  es: 'Juan Camilo Barranco · Desarrollador Backend Java',
  en: 'Juan Camilo Barranco · Java Backend Developer',
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initialLang)
  const [mode, setModeState] = useState<Mode>(initialMode)
  const [switchingTo, setSwitchingTo] = useState<Mode | null>(null)

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang)
    document.documentElement.lang = lang
    document.title = TITLES[lang]
  }, [lang])

  useEffect(() => {
    localStorage.setItem(MODE_KEY, mode)
    document.documentElement.dataset.mode = mode
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', mode === 'terminal' ? '#07090d' : '#09090b')
  }, [mode])

  const setMode = useCallback(
    (next: Mode) => {
      if (next === mode || switchingTo) return
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) {
        setModeState(next)
        window.scrollTo(0, 0)
        return
      }
      // La pantalla se "apaga", se cambia el modo a mitad de la animación y vuelve a encender.
      setSwitchingTo(next)
      window.setTimeout(() => {
        setModeState(next)
        window.scrollTo(0, 0)
      }, 380)
      window.setTimeout(() => setSwitchingTo(null), 900)
    },
    [mode, switchingTo],
  )

  const value = useMemo<Prefs>(
    () => ({ lang, mode, setLang: setLangState, setMode, switchingTo, c: content[lang], t: ui[lang] }),
    [lang, mode, setMode, switchingTo],
  )

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>
}

export function usePrefs() {
  const ctx = useContext(PrefsContext)
  if (!ctx) throw new Error('usePrefs fuera de PrefsProvider')
  return ctx
}
