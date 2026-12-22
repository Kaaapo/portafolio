import { lazy, Suspense, useEffect } from 'react'
import { usePrefs } from './lib/prefs'
import ModernView from './components/modern/ModernView'
import { LangFxOverlay } from './components/LangFx'

// La terminal se carga aparte: quien solo ve el modo moderno no la descarga.
const TerminalView = lazy(() => import('./components/terminal/TerminalView'))

export default function App() {
  const { mode, setMode, switchingTo } = usePrefs()

  // Atajo: T abre la terminal desde el modo moderno. También sirve `, pero en teclados
  // en español es una tecla muerta y el navegador no la reporta.
  useEffect(() => {
    if (mode !== 'modern') return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (target.closest('input, textarea, [contenteditable]')) return
      if ((e.key === '`' || e.key.toLowerCase() === 't') && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        setMode('terminal')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, setMode])

  return (
    <>
      {mode === 'modern' ? (
        <ModernView />
      ) : (
        <Suspense fallback={<div className="min-h-dvh bg-term-bg" />}>
          <TerminalView />
        </Suspense>
      )}
      <LangFxOverlay />
      {switchingTo && <div key={switchingTo} className={`mode-overlay to-${switchingTo}`} aria-hidden="true" />}
    </>
  )
}
