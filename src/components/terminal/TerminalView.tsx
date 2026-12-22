import { memo, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type Ref } from 'react'
import { usePrefs } from '../../lib/prefs'
import { LangSwitch, ModeSwitch } from '../Switches'
import { applyTheme, clearTheme, savedTheme } from './themes'
import { Banner, Cmd, complete, execute, HOST, RunContext, Tree, USER, Welcome, type Ctx, type Entry, type Env } from './commands'

const BOOT_KEY = 'portfolio:booted'
const QUICK = ['help', 'whoami', 'experience', 'projects', 'skills', 'contact', 'theme', 'neofetch', 'curl', 'gui']
const WINDOWS = ['about', 'experience', 'projects', 'skills', 'contact']

type LogLine = { level: 'INFO' | 'WARN'; logger: string; msg: string }

function bootLines(skillCount: number): LogLine[] {
  return [
    { level: 'INFO', logger: 'c.k.portfolio.PortfolioApplication', msg: 'Starting PortfolioApplication v1.0.0 using Java 21 with PID 1337' },
    { level: 'INFO', logger: 'c.k.portfolio.PortfolioApplication', msg: 'No active profile set, using default profile: "recruiter"' },
    { level: 'INFO', logger: 'c.k.p.experience.ExperienceRepository', msg: 'Found 3 positions [Freelance, Avantech, SIGMA]' },
    { level: 'INFO', logger: 'c.k.p.projects.ProjectRepository', msg: 'Found 2 projects [TaskFlow, Consultorio]' },
    { level: 'INFO', logger: 'c.k.p.skills.SkillRegistry', msg: `Registered ${skillCount} skills in 8 groups` },
    { level: 'INFO', logger: 'c.k.p.security.SecurityConfig', msg: 'JWT + RBAC enabled. Role RECRUITER granted full read access' },
    { level: 'INFO', logger: 'o.s.a.r.c.CachingConnectionFactory', msg: 'Connected to amqp://opportunities@neiva:5672' },
    { level: 'INFO', logger: 'c.k.p.cache.RedisCacheWarmer', msg: 'Redis cache warmed up for recurring queries' },
    { level: 'WARN', logger: 'c.k.p.coffee.CoffeeMonitor', msg: 'Coffee level below 30%. Refill recommended' },
    { level: 'INFO', logger: 'o.s.b.w.embedded.netty.NettyWebServer', msg: 'Netty started on port 443 (https)' },
    { level: 'INFO', logger: 'c.k.portfolio.PortfolioApplication', msg: 'Started PortfolioApplication in 1.337 seconds' },
  ]
}

function timestamp(base: number, offset: number) {
  // Hora de Neiva (UTC-5) en formato ISO, como los logs de Spring Boot.
  const d = new Date(base + offset - 5 * 3600_000)
  const [date, time] = d.toISOString().replace('Z', '').split('T')
  return { date: `${date}T`, time, zone: '-05:00' }
}

export default function TerminalView() {
  const { c, lang, setLang, setMode } = usePrefs()
  const env: Env = useMemo(() => ({ c, lang }), [c, lang])
  const skillCount = c.skills.reduce((n, g) => n + g.items.length, 0)

  const firstBoot = useRef(!sessionStorage.getItem(BOOT_KEY))
  const reduceMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const lines = useMemo(() => bootLines(skillCount), [skillCount])

  const [bootStart, setBootStart] = useState(() => Date.now())
  const [showBoot, setShowBoot] = useState(true)
  const [shownLogs, setShownLogs] = useState(firstBoot.current && !reduceMotion.current ? 0 : lines.length)
  const booting = showBoot && shownLogs < lines.length

  const [entries, setEntries] = useState<Entry[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState<number | null>(null)
  const [draft, setDraft] = useState('')
  const [input, setInput] = useState('')
  const [cwd, setCwd] = useState('~')
  const [lastCmd, setLastCmd] = useState<string | null>(null)
  const [sidebar, setSidebar] = useState(true)

  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const atBottom = useRef(true)
  const lastEntryRef = useRef<HTMLDivElement>(null)
  const nextId = useRef(1)

  // El tema de colores elegido con `theme` solo aplica mientras se ve la terminal.
  useLayoutEffect(() => {
    applyTheme(savedTheme())
    return () => clearTheme()
  }, [])

  // Secuencia de arranque estilo Spring Boot (se puede saltar con cualquier tecla o clic).
  useEffect(() => {
    if (!booting) return
    const id = window.setTimeout(() => setShownLogs((n) => n + 1), shownLogs === 0 ? 350 : 70 + Math.random() * 90)
    return () => window.clearTimeout(id)
  }, [booting, shownLogs])

  useEffect(() => {
    if (booting) return
    sessionStorage.setItem(BOOT_KEY, '1')
  }, [booting])

  const skipBoot = useCallback(() => setShownLogs(lines.length), [lines.length])

  useEffect(() => {
    if (!booting) return
    // `reboot` arranca con un Enter: esa misma pulsación (o su repetición) no debe saltarse el arranque.
    const since = performance.now()
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.repeat || e.timeStamp <= since || ['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return
      skipBoot()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [booting, skipBoot])

  const focusInput = useCallback(() => {
    if (window.matchMedia('(pointer: fine)').matches) inputRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    if (!booting) inputRef.current?.focus({ preventScroll: true })
  }, [booting])

  // Si la salida es más alta que la pantalla, se muestra desde su inicio; si no, se baja al final.
  useLayoutEffect(() => {
    const box = scrollRef.current
    if (!box) return
    const last = lastEntryRef.current
    if (last && last.offsetHeight > box.clientHeight - 80) box.scrollTop = last.offsetTop - 12
    else box.scrollTop = box.scrollHeight
  }, [entries, shownLogs, showBoot])

  // Al traducir el historial cambia su alto: si se estaba al final, se sigue al final.
  useLayoutEffect(() => {
    const box = scrollRef.current
    if (box && atBottom.current) box.scrollTop = box.scrollHeight
  }, [lang])

  const run = useCallback(
    (line: string, fromClick = false) => {
      const trimmed = line.trim()
      let cleared = false
      let rebooted = false
      const nextHistory = trimmed && history[history.length - 1] !== trimmed ? [...history, trimmed] : history
      const ctx: Ctx = {
        cwd,
        setCwd,
        lang,
        setLang,
        setMode,
        clear: () => (cleared = true),
        reboot: () => (rebooted = true),
        history: nextHistory,
      }
      const render = execute(trimmed, ctx)
      setHistory(nextHistory)
      setHistIdx(null)
      setInput('')
      setLastCmd(trimmed.split(/\s+/)[0]?.toLowerCase() || null)

      if (cleared) {
        setEntries([])
        setShowBoot(false)
      } else if (rebooted) {
        setEntries([])
        setShowBoot(true)
        setBootStart(Date.now())
        setShownLogs(reduceMotion.current ? lines.length : 0)
      } else {
        setEntries((prev) => [...prev.slice(-150), { id: nextId.current++, cwd, input: line, render: render ?? (() => null) }])
      }
      if (fromClick) focusInput()
    },
    [cwd, history, lang, setLang, setMode, lines.length, focusInput],
  )

  const clickRun = useCallback((cmd: string) => run(cmd, true), [run])

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      run(input)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (!history.length) return
      const idx = histIdx === null ? history.length - 1 : Math.max(0, histIdx - 1)
      if (histIdx === null) setDraft(input)
      setHistIdx(idx)
      setInput(history[idx])
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (histIdx === null) return
      const idx = histIdx + 1
      if (idx >= history.length) {
        setHistIdx(null)
        setInput(draft)
      } else {
        setHistIdx(idx)
        setInput(history[idx])
      }
    } else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault()
      const { line, options } = complete(input, cwd)
      setInput(line)
      if (options.length > 1) {
        setEntries((prev) => [
          ...prev,
          {
            id: nextId.current++,
            cwd,
            input,
            render: () => (
              <p className="flex flex-wrap gap-x-5">
                {options.map((o) => (
                  <span key={o} className={o.endsWith('/') ? 'text-term-cyan' : ''}>
                    {o}
                  </span>
                ))}
              </p>
            ),
          },
        ])
      }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault()
      setEntries([])
      setShowBoot(false)
      setLastCmd(null)
    } else if (e.key.toLowerCase() === 'c' && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault()
      setEntries((prev) => [...prev, { id: nextId.current++, cwd, input: input + '^C', render: () => null }])
      setInput('')
      setHistIdx(null)
    } else if (e.key === 'Escape') {
      setInput('')
      setHistIdx(null)
    }
  }

  return (
    <RunContext.Provider value={clickRun}>
      <div className="crt flex h-dvh flex-col bg-term-bg font-mono text-[13px] leading-relaxed text-term-text sm:text-sm">
        <TitleBar cwd={cwd} onClose={() => setMode('modern')} onClear={() => run('clear')} onToggleSidebar={() => setSidebar((s) => !s)} />

        <div className="flex min-h-0 flex-1">
          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            className="term-scroll relative min-w-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6"
            onScroll={(e) => {
              const el = e.currentTarget
              atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40
            }}
            onClick={() => {
              if (booting) return skipBoot()
              if (!window.getSelection()?.toString()) focusInput()
            }}
          >
            {showBoot && (
              <div className="space-y-4 pb-4">
                <Banner />
                <div className="text-[12px] leading-5 sm:text-[13px]">
                  {lines.slice(0, shownLogs).map((l, i) => (
                    <BootLine key={i} line={l} at={timestamp(bootStart, i * 97)} />
                  ))}
                  {booting && (
                    <p className="mt-2 text-term-dim">
                      <span className="animate-blink">▍</span> {lang === 'es' ? 'pulsa cualquier tecla para saltar' : 'press any key to skip'}
                    </p>
                  )}
                </div>
                {!booting && <Welcome env={env} />}
              </div>
            )}

            {entries.map((entry, i) => (
              <EntryRow key={entry.id} entry={entry} env={env} ref={i === entries.length - 1 ? lastEntryRef : undefined} />
            ))}

            {!booting && (
              <label className="flex items-center gap-2">
                <span className="shrink-0">
                  <Prompt cwd={cwd} />
                </span>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={onKeyDown}
                  className="min-w-0 flex-1 bg-transparent text-[16px] text-term-text caret-term-green outline-none sm:text-sm"
                  autoCapitalize="off"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="send"
                  aria-label={lang === 'es' ? 'Escribe un comando' : 'Type a command'}
                />
              </label>
            )}
            <div className="h-6" />
          </div>

          {sidebar && <Sidebar lang={lang} />}
        </div>

        {/* atajos para móvil y tableta */}
        <nav className="term-scroll flex gap-2 overflow-x-auto border-t border-term-line px-3 py-2 lg:hidden" aria-label={lang === 'es' ? 'Comandos rápidos' : 'Quick commands'}>
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => clickRun(q)}
              className="shrink-0 cursor-pointer rounded border border-term-line bg-term-panel px-2.5 py-1 text-xs text-term-green active:bg-term-line"
            >
              {q}
            </button>
          ))}
        </nav>

        <StatusBar lastCmd={lastCmd} lang={lang} />
      </div>
    </RunContext.Provider>
  )
}

/** Línea de log alineada en columnas: si el mensaje no cabe, continúa bajo sí mismo. */
function BootLine({ line: l, at }: { line: LogLine; at: ReturnType<typeof timestamp> }) {
  return (
    <p className="term-line-in flex">
      <span className="shrink-0 whitespace-pre">
        <span className="hidden text-term-dim lg:inline">
          <span className="hidden 2xl:inline">{at.date}</span>
          {at.time}
          <span className="hidden 2xl:inline">{at.zone}</span>{' '}
        </span>
        <span className={l.level === 'WARN' ? 'text-term-yellow' : 'text-term-green'}>{l.level}</span>
        <span className="hidden text-term-magenta lg:inline"> 1</span>
        <span className="text-term-dim"> --- </span>
        <span className="hidden text-term-cyan md:inline">{l.logger.padEnd(37)}</span>
        <span className="hidden text-term-dim md:inline"> : </span>
      </span>
      <span className="min-w-0 break-words">{l.msg}</span>
    </p>
  )
}

/** Memorizada: escribir en el prompt no vuelve a dibujar todo el historial. */
const EntryRow = memo(function EntryRow({ entry, env, ref }: { entry: Entry; env: Env; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="term-line-in pb-3">
      {entry.input !== null && (
        <p className="break-all">
          <Prompt cwd={entry.cwd} /> <span className="whitespace-pre-wrap text-term-text">{entry.input}</span>
        </p>
      )}
      <div className="mt-1">{entry.render(env)}</div>
    </div>
  )
})

function Prompt({ cwd }: { cwd: string }) {
  return (
    <span className="select-none">
      <span className="hidden sm:inline">
        <span className="text-term-green">{USER}</span>
        <span className="text-term-dim">@</span>
        <span className="text-term-green">{HOST}</span>
        <span className="text-term-dim">:</span>
      </span>
      <span className="text-term-cyan">{cwd}</span>
      <span className="text-term-text">$</span>
    </span>
  )
}

function TitleBar({ cwd, onClose, onClear, onToggleSidebar }: { cwd: string; onClose: () => void; onClear: () => void; onToggleSidebar: () => void }) {
  const { lang } = usePrefs()
  return (
    <header className="flex h-11 shrink-0 items-center gap-3 border-b border-term-line bg-term-panel px-3 sm:px-4">
      <div className="group flex items-center gap-2">
        <button type="button" onClick={onClose} title={lang === 'es' ? 'Volver a la vista moderna' : 'Back to modern view'} className="grid size-3 cursor-pointer place-items-center rounded-full bg-[#ff5f57]">
          <span className="sr-only">gui</span>
        </button>
        <button type="button" onClick={onClear} title="clear" className="size-3 cursor-pointer rounded-full bg-[#febc2e]">
          <span className="sr-only">clear</span>
        </button>
        <button type="button" onClick={onToggleSidebar} title={lang === 'es' ? 'Panel lateral' : 'Side panel'} className="hidden size-3 cursor-pointer rounded-full bg-[#28c840] lg:block">
          <span className="sr-only">sidebar</span>
        </button>
      </div>
      <p className="min-w-0 flex-1 truncate text-center text-xs text-term-dim">
        {USER}@{HOST}: {cwd} — zsh
      </p>
      <div className="flex items-center gap-3">
        <ModeSwitch variant="terminal" />
        <LangSwitch variant="terminal" />
      </div>
    </header>
  )
}

function Clock({ withSeconds = false }: { withSeconds?: boolean }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return <>{now.toLocaleTimeString('es-CO', { timeZone: 'America/Bogota', hour: '2-digit', minute: '2-digit', second: withSeconds ? '2-digit' : undefined, hour12: false })}</>
}

function Uptime() {
  const start = useRef(Date.now())
  const [s, setS] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setS(Math.floor((Date.now() - start.current) / 1000)), 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <>
      {String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}
    </>
  )
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-b border-term-line px-4 py-3">
      <h2 className="mb-2 text-[11px] tracking-widest text-term-dim uppercase">{title}</h2>
      {children}
    </section>
  )
}

function Sidebar({ lang }: { lang: 'es' | 'en' }) {
  const es = lang === 'es'
  return (
    <aside className="term-scroll hidden w-72 shrink-0 overflow-y-auto border-l border-term-line bg-term-panel/60 text-[13px] lg:block">
      <Panel title={es ? 'explorador' : 'explorer'}>
        <Tree />
      </Panel>
      <Panel title={es ? 'estado' : 'status'}>
        <dl className="space-y-1">
          <div className="flex justify-between">
            <dt className="text-term-dim">{es ? 'estado' : 'status'}</dt>
            <dd className="text-term-green">● open to work</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-term-dim">{es ? 'hora en Neiva' : 'Neiva time'}</dt>
            <dd>
              <Clock withSeconds />
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-term-dim">{es ? 'modalidad' : 'work mode'}</dt>
            <dd>{es ? 'remoto / híbrido' : 'remote / hybrid'}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-term-dim">{es ? 'tema' : 'theme'}</dt>
            <dd>
              <Cmd run="theme">{es ? 'cambiar' : 'change'}</Cmd>
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-term-dim">{es ? 'sesión' : 'session'}</dt>
            <dd>
              <Uptime />
            </dd>
          </div>
        </dl>
      </Panel>
      <Panel title={es ? 'atajos' : 'shortcuts'}>
        <ul className="space-y-1 text-term-dim">
          <li>
            <kbd className="text-term-text">Tab</kbd> {es ? 'autocompletar' : 'autocomplete'}
          </li>
          <li>
            <kbd className="text-term-text">↑ ↓</kbd> {es ? 'historial' : 'history'}
          </li>
          <li>
            <kbd className="text-term-text">Ctrl+L</kbd> {es ? 'limpiar' : 'clear'}
          </li>
          <li>
            <kbd className="text-term-text">Ctrl+C</kbd> {es ? 'cancelar línea' : 'cancel line'}
          </li>
        </ul>
      </Panel>
    </aside>
  )
}

function StatusBar({ lastCmd, lang }: { lastCmd: string | null; lang: 'es' | 'en' }) {
  const run = useContext(RunContext)
  return (
    <footer className="flex h-7 shrink-0 items-stretch overflow-hidden bg-term-panel text-xs">
      <span className="flex items-center bg-term-green px-2.5 font-semibold text-term-bg">[{HOST}]</span>
      <div className="term-scroll flex min-w-0 flex-1 items-stretch overflow-x-auto">
        <span className={`flex items-center px-2.5 ${!lastCmd || !WINDOWS.includes(lastCmd) ? 'bg-term-line text-term-text' : 'text-term-dim'}`}>0:zsh</span>
        {WINDOWS.map((w, i) => (
          <button
            key={w}
            type="button"
            onClick={() => run(w)}
            className={`flex shrink-0 cursor-pointer items-center px-2.5 transition-colors ${lastCmd === w ? 'bg-term-line text-term-green' : 'text-term-dim hover:text-term-text'}`}
          >
            {i + 1}:{w}
            {lastCmd === w && '*'}
          </button>
        ))}
      </div>
      <span className="hidden items-center gap-3 px-3 text-term-dim sm:flex">
        <span className="text-term-yellow">{lang}</span>
        <span>
          <Clock />
        </span>
      </span>
    </footer>
  )
}
