import { createContext, useContext, type ReactNode } from 'react'
import { links, type Content, type Job, type Lang, type Project } from '../../data/content'
import { plain, Rich } from '../../lib/rich'
import type { Mode } from '../../lib/prefs'
import { isTheme, savedTheme, switchTheme, THEME_NAMES, THEMES, useTheme, type ThemeName } from './themes'

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

export type Env = { c: Content; lang: Lang }
/** Las salidas se guardan como función del idioma: al cambiarlo, todo el historial se traduce. */
export type Render = (env: Env) => ReactNode
export type Entry = { id: number; cwd: string; input: string | null; render: Render }

export type Ctx = {
  cwd: string
  setCwd: (cwd: string) => void
  lang: Lang
  setLang: (lang: Lang) => void
  setMode: (mode: Mode) => void
  clear: () => void
  reboot: () => void
  history: string[]
}

const tr = (env: { lang: Lang }) => (es: string, en: string) => (env.lang === 'es' ? es : en)

/** Permite que cualquier salida ejecute comandos al hacer clic. */
export const RunContext = createContext<(cmd: string) => void>(() => {})

export const HOME = '~'
export const USER = 'juan'
export const HOST = 'kaaapo'

// ---------------------------------------------------------------------------
// Piezas de salida
// ---------------------------------------------------------------------------

export function Cmd({ children, run }: { children: ReactNode; run?: string }) {
  const exec = useContext(RunContext)
  const cmd = run ?? String(children)
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation()
        exec(cmd)
      }}
      className="cursor-pointer text-term-green underline decoration-term-green/30 underline-offset-4 hover:decoration-term-green"
    >
      {children}
    </button>
  )
}

function Ext({ href, children, download = false }: { href: string; children: ReactNode; download?: boolean }) {
  return (
    <a
      href={href}
      target={download || !href.startsWith('http') ? undefined : '_blank'}
      rel="noreferrer"
      download={download || undefined}
      onClick={(e) => e.stopPropagation()}
      className="text-term-cyan underline decoration-term-cyan/30 underline-offset-4 hover:decoration-term-cyan"
    >
      {children}
    </a>
  )
}

const hl = 'font-normal text-term-yellow'

function H({ children }: { children: ReactNode }) {
  return <p className="font-semibold text-term-cyan">{children}</p>
}

function Dim({ children }: { children: ReactNode }) {
  return <span className="text-term-dim">{children}</span>
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2 pl-2">
      <span className="text-term-dim">-</span>
      <span>{children}</span>
    </p>
  )
}

function Tags({ items }: { items: string[] }) {
  return (
    <p className="flex flex-wrap gap-x-2 gap-y-0.5 pl-2">
      {items.map((s) => (
        <span key={s} className="text-term-magenta">
          [{s}]
        </span>
      ))}
    </p>
  )
}

function Err({ children }: { children: ReactNode }) {
  return <p className="text-term-red">{children}</p>
}

/** Resalta un valor JSON con colores. */
export function Json({ value }: { value: unknown }) {
  const out: ReactNode[] = []
  let k = 0
  const pad = (n: number) => '  '.repeat(n)
  const walk = (v: unknown, depth: number) => {
    if (v === null) out.push(<span key={k++} className="text-term-orange">null</span>)
    else if (typeof v === 'string') out.push(<span key={k++} className="text-term-green">"{v}"</span>)
    else if (typeof v === 'number' || typeof v === 'boolean') out.push(<span key={k++} className="text-term-orange">{String(v)}</span>)
    else if (Array.isArray(v)) {
      if (v.every((x) => typeof x === 'string') && v.join(', ').length < 70) {
        out.push(<span key={k++} className="text-term-dim">[</span>)
        v.forEach((x, i) => {
          out.push(<span key={k++} className="text-term-green">"{x as string}"</span>)
          if (i < v.length - 1) out.push(<span key={k++} className="text-term-dim">, </span>)
        })
        out.push(<span key={k++} className="text-term-dim">]</span>)
        return
      }
      out.push(<span key={k++} className="text-term-dim">{'[\n'}</span>)
      v.forEach((x, i) => {
        out.push(pad(depth + 1))
        walk(x, depth + 1)
        out.push(<span key={k++} className="text-term-dim">{i < v.length - 1 ? ',\n' : '\n'}</span>)
      })
      out.push(pad(depth), <span key={k++} className="text-term-dim">]</span>)
    } else if (typeof v === 'object') {
      const entries = Object.entries(v as Record<string, unknown>)
      out.push(<span key={k++} className="text-term-dim">{'{\n'}</span>)
      entries.forEach(([key, x], i) => {
        out.push(pad(depth + 1), <span key={k++} className="text-term-cyan">"{key}"</span>, <span key={k++} className="text-term-dim">: </span>)
        walk(x, depth + 1)
        out.push(<span key={k++} className="text-term-dim">{i < entries.length - 1 ? ',\n' : '\n'}</span>)
      })
      out.push(pad(depth), <span key={k++} className="text-term-dim">{'}'}</span>)
    }
  }
  walk(value, 0)
  return <pre className="whitespace-pre-wrap break-words">{out}</pre>
}

export const BANNER = String.raw`     ██╗██╗   ██╗ █████╗ ███╗   ██╗     ██████╗ █████╗ ███╗   ███╗██╗██╗      ██████╗
     ██║██║   ██║██╔══██╗████╗  ██║    ██╔════╝██╔══██╗████╗ ████║██║██║     ██╔═══██╗
     ██║██║   ██║███████║██╔██╗ ██║    ██║     ███████║██╔████╔██║██║██║     ██║   ██║
██   ██║██║   ██║██╔══██║██║╚██╗██║    ██║     ██╔══██║██║╚██╔╝██║██║██║     ██║   ██║
╚█████╔╝╚██████╔╝██║  ██║██║ ╚████║    ╚██████╗██║  ██║██║ ╚═╝ ██║██║███████╗╚██████╔╝
 ╚════╝  ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═══╝     ╚═════╝╚═╝  ╚═╝╚═╝     ╚═╝╚═╝╚══════╝ ╚═════╝`

const LOGO = String.raw`     ██╗ ██████╗
     ██║██╔════╝
     ██║██║
██   ██║██║
╚█████╔╝╚██████╗
 ╚════╝  ╚═════╝`

const CELL_W = 6
const CELL_H = 12
// Trazos de cada carácter de caja dentro de una celda de 6×12.
const BOX: Record<string, string> = {
  '═': 'M0 5h6M0 7h6',
  '║': 'M2 0v12M4 0v12',
  '╔': 'M2 12V5h4M4 12V7h2',
  '╗': 'M0 5h4v7M0 7h2v5',
  '╚': 'M2 0v7h4M4 0v5h2',
  '╝': 'M4 0v7H0M2 0v5H0',
}

/**
 * Dibuja el arte ASCII como SVG. La fuente no trae los caracteres de caja y cada sistema los
 * reemplaza con otra de distinto ancho, así que como texto las letras salen deformadas.
 */
function AsciiArt({ art, label, className = '' }: { art: string; label: string; className?: string }) {
  const rows = art.split('\n')
  const cols = Math.max(...rows.map((r) => r.length))
  let blocks = ''
  const lines: ReactNode[] = []
  rows.forEach((row, y) => {
    for (const run of row.matchAll(/█+/g)) blocks += `M${run.index * CELL_W} ${y * CELL_H}h${run[0].length * CELL_W}v${CELL_H}h-${run[0].length * CELL_W}z`
    ;[...row].forEach((ch, x) => {
      if (BOX[ch]) lines.push(<path key={`${x}-${y}`} d={BOX[ch]} transform={`translate(${x * CELL_W} ${y * CELL_H})`} />)
    })
  })
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${cols * CELL_W} ${rows.length * CELL_H}`} className={`crt-glow-svg block h-auto text-term-green ${className}`}>
      <path d={blocks} fill="currentColor" />
      <g fill="none" stroke="currentColor" strokeWidth="1" opacity="0.75">
        {lines}
      </g>
    </svg>
  )
}

export function Banner() {
  return <AsciiArt art={BANNER} label="Juan Camilo" className="w-full max-w-[620px]" />
}

// ---------------------------------------------------------------------------
// Vistas de contenido
// ---------------------------------------------------------------------------

function Whoami({ env }: { env: Env }) {
  const { c } = env
  return (
    <div>
      <p className="font-semibold text-term-green">{c.name.toLowerCase()}</p>
      <p>
        {c.role} <Dim>·</Dim> {c.location} <Dim>(UTC-5)</Dim>
      </p>
      <p className="text-term-yellow">→ {c.tagline}</p>
    </div>
  )
}

function About({ env }: { env: Env }) {
  const { c } = env
  const t = tr(env)
  return (
    <div className="space-y-3">
      <H># {t('Sobre mí', 'About me')}</H>
      {c.about.map((p, i) => (
        <p key={i}>
          <Rich text={p} strongClass={hl} />
        </p>
      ))}
      <div className="grid gap-x-4 sm:grid-cols-[max-content_1fr]">
        {c.facts.map((f) => (
          <p key={f.label} className="contents">
            <span className="text-term-magenta">{f.label.toLowerCase()}</span>
            <span className="mb-1 sm:mb-0">{f.value}</span>
          </p>
        ))}
      </div>
    </div>
  )
}

function ExperienceList({ env }: { env: Env }) {
  const t = tr(env)
  return (
    <div className="space-y-1">
      <Dim>
        {t('total', 'total')} {env.c.jobs.length}
      </Dim>
      {env.c.jobs.map((j, i) => (
        <div key={j.id} className="grid gap-x-4 sm:grid-cols-[2.5rem_13rem_1fr]">
          <Dim>[{i + 1}]</Dim>
          <span className="text-term-dim">{j.period}</span>
          <p>
            <Cmd run={`experience ${j.id}`}>{j.company}</Cmd> <Dim>—</Dim> {j.role}
            {j.current && <span className="text-term-green"> ● {t('actual', 'current')}</span>}
          </p>
        </div>
      ))}
      <p className="pt-2 text-term-dim">
        {t('Detalle:', 'Details:')} <Cmd run="experience avantech">experience avantech</Cmd> · {t('todo:', 'all:')}{' '}
        <Cmd run="experience --all">experience --all</Cmd> · <Cmd run="git log">git log</Cmd>
      </p>
    </div>
  )
}

function JobDetail({ job, env }: { job: Job; env: Env }) {
  const t = tr(env)
  return (
    <div className="space-y-1">
      <H>
        # {job.role} <span className="text-term-dim">@</span> <span className="text-term-green">{job.company}</span>
      </H>
      <p className="text-term-dim">
        {[job.mode, job.period].filter(Boolean).join(' · ')}
        {job.current && <span className="text-term-green"> · ● {t('actual', 'current')}</span>}
      </p>
      <p className="text-term-dim italic">&gt; {job.summary}</p>
      <div className="space-y-1 pt-1">
        {job.bullets.map((b, i) => (
          <Bullet key={i}>
            <Rich text={b} strongClass={hl} />
          </Bullet>
        ))}
      </div>
      <p className="pt-1 text-term-dim">stack:</p>
      <Tags items={job.stack} />
    </div>
  )
}

function ProjectList({ env }: { env: Env }) {
  const t = tr(env)
  return (
    <div className="space-y-2">
      {env.c.projects.map((p) => (
        <div key={p.id}>
          <p>
            <span className="text-term-dim">drwxr-xr-x </span>
            <Cmd run={`projects ${p.id}`}>{p.id}/</Cmd>
            {p.note && <span className="text-term-magenta"> ({p.note.toLowerCase()})</span>}
          </p>
          <p className="pl-2 text-term-dim">└─ {p.tagline}</p>
        </div>
      ))}
      <p className="pt-1 text-term-dim">
        {t('Detalle:', 'Details:')} <Cmd run="projects taskflow">projects taskflow</Cmd>
      </p>
    </div>
  )
}

function ProjectDetail({ p, env }: { p: Project; env: Env }) {
  const t = tr(env)
  return (
    <div className="space-y-1">
      <H>
        # {p.name}
        {p.note && <span className="font-normal text-term-magenta"> ({p.note.toLowerCase()})</span>}
      </H>
      <p className="text-term-yellow">{p.tagline}</p>
      <p>{p.description}</p>
      <div className="space-y-1 pt-1">
        {p.bullets.map((b, i) => (
          <Bullet key={i}>
            <Rich text={b} strongClass={hl} />
          </Bullet>
        ))}
      </div>
      <p className="flex flex-wrap gap-x-5 pt-1">
        {p.numbers.map((n) => (
          <span key={n.label}>
            <span className="text-term-green">{n.value}</span> <Dim>{n.label}</Dim>
          </span>
        ))}
      </p>
      <p className="pt-1 text-term-dim">stack:</p>
      <Tags items={p.stack} />
      {p.links.length > 0 && <p className="pt-1 text-term-dim">{t('enlaces:', 'links:')}</p>}
      {p.links.map((l) => (
        <p key={l.href} className="pl-2">
          <span className="text-term-dim">↗ </span>
          <span className="text-term-magenta">{l.label.toLowerCase()}</span> <Ext href={l.href}>{l.href.replace('https://', '')}</Ext>
        </p>
      ))}
    </div>
  )
}

function Skills({ env }: { env: Env }) {
  const t = tr(env)
  const total = env.c.skills.reduce((n, g) => n + g.items.length, 0)
  return (
    <div className="space-y-2">
      {env.c.skills.map((g) => (
        <div key={g.id}>
          <p>
            <span className="text-term-cyan">▸ {g.title}</span> <Dim>({g.items.length})</Dim>
          </p>
          <p className="pl-4">
            {g.items.map((s, i) => (
              <span key={s}>
                {s}
                {i < g.items.length - 1 && <Dim> · </Dim>}
              </span>
            ))}
          </p>
        </div>
      ))}
      <p className="text-term-dim">
        {total} {t('habilidades. También como JSON:', 'skills. Also as JSON:')} <Cmd run="cat skills.json">cat skills.json</Cmd>
      </p>
    </div>
  )
}

function Education({ env }: { env: Env }) {
  const t = tr(env)
  return (
    <div className="space-y-2">
      <H># {t('Formación', 'Education')}</H>
      {env.c.education.map((e) => (
        <div key={e.title}>
          <p className="text-term-green">{e.title}</p>
          <p className="pl-2 text-term-dim">
            {e.place} · {e.period}
          </p>
        </div>
      ))}
      <H># {t('Idiomas', 'Languages')}</H>
      {env.c.languages.map((l, i) => (
        <p key={l.name} className="grid grid-cols-[6rem_1fr] sm:grid-cols-[6rem_12rem_1fr]">
          <span>{l.name}</span>
          <span className="hidden text-term-green sm:inline">{i === 0 ? '██████████' : '█████░░░░░'}</span>
          <Dim>{l.level}</Dim>
        </p>
      ))}
    </div>
  )
}

function Contact({ env, intro }: { env: Env; intro?: ReactNode }) {
  const t = tr(env)
  const rows: [string, ReactNode][] = [
    ['email', <Ext href={`mailto:${links.email}`}>{links.email}</Ext>],
    [t('teléfono', 'phone'), <Ext href={links.phone}>{links.phoneLabel}</Ext>],
    ['linkedin', <Ext href={links.linkedin}>{links.linkedinLabel}</Ext>],
    ['github', <Ext href={links.github}>{links.githubLabel}</Ext>],
    [
      'cv',
      <span>
        <Ext href={links.cv.es} download>
          cv-es.pdf
        </Ext>{' '}
        <Dim>·</Dim>{' '}
        <Ext href={links.cv.en} download>
          cv-en.pdf
        </Ext>
      </span>,
    ],
  ]
  return (
    <div className="space-y-2">
      {intro}
      <H># {t('Contacto', 'Contact')}</H>
      <div className="grid gap-x-4 sm:grid-cols-[6rem_1fr]">
        {rows.map(([k, v]) => (
          <p key={k} className="contents">
            <span className="text-term-magenta">{k}</span>
            <span className="mb-1 break-all sm:mb-0">{v}</span>
          </p>
        ))}
      </div>
      <p className="text-term-dim">{env.c.availability} (UTC-5).</p>
    </div>
  )
}

function yearsSince(year: number, month: number, lang: Lang) {
  const now = new Date()
  let months = (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month)
  const y = Math.floor(months / 12)
  months %= 12
  return lang === 'es' ? `${y} años, ${months} meses` : `${y} years, ${months} months`
}

function Neofetch({ env }: { env: Env }) {
  const t = tr(env)
  const { c } = env
  const total = c.skills.reduce((n, g) => n + g.items.length, 0)
  const rows: [string, string][] = [
    ['OS', 'Neiva, Colombia (UTC-5)'],
    ['Host', c.role],
    ['Uptime', yearsSince(2023, 1, env.lang) + t(' programando profesionalmente', ' coding professionally')],
    ['Kernel', 'Java 21 · Spring Boot'],
    ['Shell', 'zsh (portfolio edition)'],
    ['Packages', `${total} ${t('habilidades', 'skills')} (${c.skills.length} ${t('grupos', 'groups')})`],
    [t('Arquitectura', 'Architecture'), 'hexagonal / clean / event-driven'],
    [t('Idiomas', 'Languages'), c.languages.map((l) => `${l.name} (${l.level.split(' ')[0]})`).join(', ')],
    [t('Estado', 'Status'), c.availability],
  ]
  const colors = ['bg-term-red', 'bg-term-green', 'bg-term-yellow', 'bg-term-cyan', 'bg-term-magenta', 'bg-term-orange', 'bg-term-text']
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:gap-8">
      <AsciiArt art={LOGO} label="JC" className="w-36 shrink-0 self-start" />
      <div>
        <p>
          <span className="text-term-green">{USER}</span>@<span className="text-term-green">{HOST}</span>
        </p>
        <p className="text-term-dim">{'-'.repeat(USER.length + HOST.length + 1)}</p>
        {rows.map(([k, v]) => (
          <p key={k}>
            <span className="text-term-cyan">{k}</span>: {v}
          </p>
        ))}
        <p className="mt-2 flex gap-0">
          {colors.map((col) => (
            <span key={col} className={`inline-block h-3.5 w-6 ${col}`} />
          ))}
        </p>
      </div>
    </div>
  )
}

const COMMITS: { hash: string; date: string; es: string; en: string; head?: boolean }[] = [
  { hash: 'f4c1d2a', date: 'Feb 2026', head: true, es: 'feat: empiezo como freelance — sistema de escritorio para un consultorio odontológico', en: 'feat: start freelancing — desktop system for a dental practice' },
  { hash: '9b7e310', date: 'Feb 2026', es: 'chore(avantech): cierro dos años de backend multi-tenant', en: 'chore(avantech): wrap up two years of multi-tenant backend' },
  { hash: '3ad9c57', date: '2024–2026', es: 'perf(avantech): caché con Redis y Spring Cache para mejorar los tiempos de respuesta', en: 'perf(avantech): Redis and Spring Cache to improve response times' },
  { hash: 'c08e4b1', date: '2024–2026', es: 'ci(avantech): pipelines en Azure DevOps para compilar, probar y desplegar', en: 'ci(avantech): Azure DevOps pipelines to build, test and deploy' },
  { hash: '5e21f9d', date: 'Feb 2024', es: 'feat(avantech): microservicios hexagonales con Spring Boot, WebFlux y RabbitMQ', en: 'feat(avantech): hexagonal microservices with Spring Boot, WebFlux and RabbitMQ' },
  { hash: '7f3a0c8', date: '2023', es: 'test(sigma): pruebas de toda la capa de dominio con JUnit 5 y Testcontainers', en: 'test(sigma): full domain-layer tests with JUnit 5 and Testcontainers' },
  { hash: 'a62b4e9', date: 'Ene 2023', es: 'feat(sigma): sistema de maquinaria y nómina con Clean Architecture', en: 'feat(sigma): machinery & payroll system with Clean Architecture' },
  { hash: '1d0c0de', date: 'Oct 2022', es: 'init: diplomado en desarrollo de software @ MinTIC', en: 'init: diploma in software development @ MinTIC' },
]

function GitLog({ env, oneline }: { env: Env; oneline: boolean }) {
  return (
    <div className={oneline ? '' : 'space-y-3'}>
      {COMMITS.map((cm) =>
        oneline ? (
          <p key={cm.hash}>
            <span className="text-term-yellow">{cm.hash}</span> {cm[env.lang]}
          </p>
        ) : (
          <div key={cm.hash}>
            <p className="text-term-yellow">
              commit {cm.hash}
              {cm.head && (
                <span>
                  {' '}
                  (<span className="text-term-cyan">HEAD</span> -&gt; <span className="text-term-green">main</span>)
                </span>
              )}
            </p>
            <p>Author: Juan Camilo Barranco &lt;{links.email}&gt;</p>
            <p>Date: &nbsp; {cm.date.replace('Ene', env.lang === 'es' ? 'Ene' : 'Jan')}</p>
            <p className="pl-6">{cm[env.lang]}</p>
          </div>
        ),
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Sistema de archivos simulado
// ---------------------------------------------------------------------------

export const DIRS: Record<string, string[]> = {
  '~': ['about.md', 'contact.md', 'education.md', 'skills.json', 'experience/', 'projects/', 'cv/'],
  '~/experience': ['freelance.md', 'avantech.md', 'sigma.md'],
  '~/projects': ['taskflow.md', 'consultorio.md'],
  '~/cv': ['cv-es.pdf', 'cv-en.pdf'],
}

const skillsJson = (env: Env) => Object.fromEntries(env.c.skills.map((g) => [g.id, g.items]))

function fileRender(path: string): Render | 'binary' | null {
  const job = path.match(/^~\/experience\/(\w+)\.md$/)?.[1]
  const proj = path.match(/^~\/projects\/(\w+)\.md$/)?.[1]
  if (path === '~/about.md') return (env) => <About env={env} />
  if (path === '~/contact.md') return (env) => <Contact env={env} />
  if (path === '~/education.md') return (env) => <Education env={env} />
  if (path === '~/skills.json') return (env) => <Json value={skillsJson(env)} />
  if (job && DIRS['~/experience'].includes(`${job}.md`))
    return (env) => <JobDetail job={env.c.jobs.find((j) => j.id === job)!} env={env} />
  if (proj && DIRS['~/projects'].includes(`${proj}.md`))
    return (env) => <ProjectDetail p={env.c.projects.find((p) => p.id === proj)!} env={env} />
  if (path.startsWith('~/cv/') && DIRS['~/cv'].includes(path.slice(5))) return 'binary'
  return null
}

export function resolvePath(cwd: string, arg = ''): string {
  if (!arg || arg === '~') return '~'
  let parts: string[]
  if (arg.startsWith('~')) parts = arg.slice(1).split('/')
  else if (arg.startsWith('/home/juan')) parts = arg.slice(10).split('/')
  else if (arg.startsWith('/')) return arg.replace(/\/+$/, '') || '/'
  else parts = [...cwd.slice(1).split('/'), ...arg.split('/')]
  const stack: string[] = []
  for (const p of parts) {
    if (!p || p === '.') continue
    if (p === '..') stack.pop()
    else stack.push(p)
  }
  return ['~', ...stack].join('/')
}

const isDir = (p: string) => Object.hasOwn(DIRS, p)
const cvHref = (path: string) => (path.endsWith('cv-en.pdf') ? links.cv.en : links.cv.es)

function Listing({ path }: { path: string }) {
  return (
    <p className="flex flex-wrap gap-x-5 gap-y-0.5">
      {DIRS[path].map((name) => {
        const full = `${path}/${name.replace(/\/$/, '')}`
        const dir = name.endsWith('/')
        return (
          <Cmd key={name} run={dir ? `ls ${full}` : full.endsWith('.pdf') ? `open ${full}` : `cat ${full}`}>
            <span className={dir ? 'font-semibold text-term-cyan' : name.endsWith('.pdf') ? 'text-term-red' : 'text-term-text'}>{name}</span>
          </Cmd>
        )
      })}
    </p>
  )
}

export function Tree() {
  const lines: ReactNode[] = []
  const walk = (path: string, prefix: string) => {
    DIRS[path].forEach((name, i) => {
      const last = i === DIRS[path].length - 1
      const full = `${path}/${name.replace(/\/$/, '')}`
      const dir = name.endsWith('/')
      lines.push(
        <p key={full}>
          <span className="whitespace-pre text-term-dim">
            {prefix}
            {last ? '└── ' : '├── '}
          </span>
          <Cmd run={dir ? `ls ${full}` : full.endsWith('.pdf') ? `open ${full}` : `cat ${full}`}>
            <span className={dir ? 'font-semibold text-term-cyan' : name.endsWith('.pdf') ? 'text-term-red' : 'text-term-text'}>{name}</span>
          </Cmd>
        </p>,
      )
      if (dir) walk(full, prefix + (last ? '    ' : '│   '))
    })
  }
  walk('~', '')
  return (
    <div>
      <p className="font-semibold text-term-cyan">~</p>
      {lines}
    </div>
  )
}

// ---------------------------------------------------------------------------
// API simulada para curl
// ---------------------------------------------------------------------------

const ENDPOINTS = ['/api/profile', '/api/experience', '/api/projects', '/api/skills', '/api/contact', '/actuator/health']

function apiResponse(path: string, env: Env, at: Date): { status: number; body: unknown } {
  const { c } = env
  switch (path) {
    case '/api/profile':
      return {
        status: 200,
        body: { name: c.name, role: c.role, location: c.location, timezone: 'UTC-5', availability: c.availability, summary: c.intro, languages: c.languages.map((l) => `${l.name} (${l.level})`) },
      }
    case '/api/experience':
      return {
        status: 200,
        body: c.jobs.map((j) => ({ company: j.company, role: j.role, period: j.period, ...(j.mode ? { mode: j.mode } : {}), highlights: j.bullets.map(plain), stack: j.stack })),
      }
    case '/api/projects':
      return { status: 200, body: c.projects.map((p) => ({ name: p.name, description: p.tagline, ...(p.links.length ? { url: p.links[0].href } : {}), stack: p.stack })) }
    case '/api/skills':
      return { status: 200, body: skillsJson(env) }
    case '/api/contact':
      return { status: 200, body: { email: links.email, phone: links.phoneLabel, linkedin: links.linkedin, github: links.github, cv: links.cv[env.lang] } }
    case '/actuator/health':
      return { status: 200, body: { status: 'UP', components: { coffee: { status: 'UP' }, motivation: { status: 'UP' }, openToWork: { status: 'UP' } } } }
    case '/coffee':
      return { status: 418, body: { status: 418, error: "I'm a teapot", message: tr(env)('Prueba con un tinto en Neiva.', 'Try a tinto in Neiva instead.') } }
    default:
      return { status: 404, body: { timestamp: at.toISOString(), status: 404, error: 'Not Found', path } }
  }
}

const STATUS_TEXT: Record<number, string> = { 200: 'OK', 404: 'Not Found', 418: "I'm a teapot" }

function Curl({ path, env, verbose, at }: { path: string; env: Env; verbose: boolean; at: Date }) {
  const { status, body } = apiResponse(path, env, at)
  const ok = status < 400
  return (
    <div>
      {verbose && (
        <div className="text-term-dim">
          <p>&gt; GET {path} HTTP/1.1</p>
          <p>&gt; Host: {HOST}.dev</p>
          <p>&gt; Accept: application/json</p>
          <p>&gt;</p>
        </div>
      )}
      <p className={ok ? 'text-term-green' : status === 418 ? 'text-term-yellow' : 'text-term-red'}>
        {verbose && '< '}HTTP/1.1 {status} {STATUS_TEXT[status]}
      </p>
      {verbose && (
        <div className="text-term-dim">
          <p>&lt; content-type: application/json</p>
          <p>&lt; x-powered-by: Spring Boot (more or less)</p>
          <p>&lt;</p>
        </div>
      )}
      <Json value={body} />
    </div>
  )
}

// ---------------------------------------------------------------------------
// Registro de comandos
// ---------------------------------------------------------------------------

type CommandDef = { name: string; group: 'me' | 'files' | 'system' | 'fun'; es: string; en: string; usage?: string }

export const COMMANDS: CommandDef[] = [
  { name: 'whoami', group: 'me', es: 'quién soy, en una línea', en: 'who I am, in one line' },
  { name: 'about', group: 'me', es: 'sobre mí', en: 'about me' },
  { name: 'experience', group: 'me', es: 'experiencia laboral', en: 'work experience', usage: '[id|--all]' },
  { name: 'projects', group: 'me', es: 'proyectos', en: 'projects', usage: '[id]' },
  { name: 'skills', group: 'me', es: 'habilidades técnicas', en: 'technical skills' },
  { name: 'education', group: 'me', es: 'formación e idiomas', en: 'education and languages' },
  { name: 'contact', group: 'me', es: 'cómo contactarme', en: 'how to reach me' },
  { name: 'cv', group: 'me', es: 'descargar mi CV en PDF', en: 'download my CV as PDF', usage: '[es|en]' },
  { name: 'ls', group: 'files', es: 'listar archivos', en: 'list files', usage: '[dir]' },
  { name: 'cd', group: 'files', es: 'cambiar de carpeta', en: 'change directory', usage: '<dir>' },
  { name: 'cat', group: 'files', es: 'ver un archivo', en: 'print a file', usage: '<file>' },
  { name: 'tree', group: 'files', es: 'ver todo el árbol', en: 'show the whole tree' },
  { name: 'open', group: 'files', es: 'abrir enlace o archivo', en: 'open a link or file', usage: '<github|linkedin|phone|file>' },
  { name: 'pwd', group: 'files', es: 'carpeta actual', en: 'current directory' },
  { name: 'help', group: 'system', es: 'esta ayuda', en: 'this help' },
  { name: 'clear', group: 'system', es: 'limpiar la pantalla (Ctrl+L)', en: 'clear the screen (Ctrl+L)' },
  { name: 'history', group: 'system', es: 'comandos usados', en: 'command history' },
  { name: 'lang', group: 'system', es: 'cambiar idioma', en: 'switch language', usage: '<es|en>' },
  { name: 'gui', group: 'system', es: 'volver a la vista moderna', en: 'back to the modern view' },
  { name: 'date', group: 'system', es: 'fecha y hora en Neiva', en: 'date and time in Neiva' },
  { name: 'echo', group: 'system', es: 'repetir un texto', en: 'print text', usage: '<text>' },
  { name: 'theme', group: 'fun', es: 'cambiar los colores de la terminal', en: 'change the terminal colors', usage: '[name|random]' },
  { name: 'neofetch', group: 'fun', es: 'resumen del "sistema"', en: 'system summary' },
  { name: 'curl', group: 'fun', es: 'consultar mi API', en: 'query my API', usage: '<endpoint>' },
  { name: 'git', group: 'fun', es: 'mi trayectoria como commits', en: 'my career as commits', usage: 'log [--oneline]' },
  { name: 'banner', group: 'fun', es: 'el banner otra vez', en: 'show the banner again' },
  { name: 'reboot', group: 'fun', es: 'reiniciar la "aplicación"', en: 'restart the app' },
  { name: 'sudo', group: 'fun', es: 'pruébalo: sudo hire-me', en: 'try it: sudo hire-me', usage: '<cmd>' },
]

const HIDDEN = ['java', 'mvn', './mvnw', 'exit', 'rm', 'vim', 'hire', 'hireme', 'cls', 'ifconfig']

export const ALL_COMMAND_NAMES = [...COMMANDS.map((c) => c.name), ...HIDDEN]

function Help({ env }: { env: Env }) {
  const t = tr(env)
  const groups: [CommandDef['group'], string][] = [
    ['me', t('Sobre mí', 'About me')],
    ['files', t('Archivos', 'Files')],
    ['system', t('Sistema', 'System')],
    ['fun', 'Extras'],
  ]
  return (
    <div className="space-y-3">
      <p className="text-term-dim">
        {t('Haz clic en un comando o escríbelo. ', 'Click a command or type it. ')}
        <span className="hidden sm:inline">{t('Tab autocompleta, ↑↓ recorre el historial.', 'Tab autocompletes, ↑↓ browses history.')}</span>
      </p>
      {groups.map(([g, title]) => (
        <div key={g}>
          <H>{title}</H>
          <div className="grid gap-x-4 sm:grid-cols-[max-content_1fr]">
            {COMMANDS.filter((c) => c.group === g).map((c) => (
              <p key={c.name} className="contents">
                <span className="pl-2">
                  <Cmd>{c.name}</Cmd>
                  {c.usage && <span className="text-term-dim"> {c.usage}</span>}
                </span>
                <span className="mb-1 pl-6 text-term-dim sm:mb-0 sm:pl-0">{c[env.lang]}</span>
              </p>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Welcome({ env }: { env: Env }) {
  const t = tr(env)
  return (
    <div className="space-y-1">
      <p>
        {t('Hola, soy ', "Hi, I'm ")}
        <span className="text-term-green">{env.c.firstName}</span>
        {t(', desarrollador backend Java.', ', a Java backend developer.')}
      </p>
      <p>
        {t('Escribe ', 'Type ')}
        <Cmd>help</Cmd>
        {t(' para ver los comandos, o empieza por: ', ' to see all commands, or start with: ')}
        <Cmd>whoami</Cmd> <Dim>·</Dim> <Cmd>experience</Cmd> <Dim>·</Dim> <Cmd>projects</Cmd> <Dim>·</Dim> <Cmd>neofetch</Cmd> <Dim>·</Dim> <Cmd>theme</Cmd>
      </p>
      <p className="text-term-dim">
        {t('¿Prefieres la vista normal? Escribe ', 'Prefer the regular view? Type ')}
        <Cmd>gui</Cmd>
        {t(' o usa el selector de arriba.', ' or use the switch at the top.')}
      </p>
    </div>
  )
}

function ThemeList({ env }: { env: Env }) {
  const t = tr(env)
  const current = useTheme()
  return (
    <div className="space-y-1">
      <p className="text-term-dim">{t('Temas disponibles (haz clic o escribe theme <nombre>):', 'Available themes (click or type theme <name>):')}</p>
      {THEME_NAMES.map((name) => {
        const p = THEMES[name].palette
        return (
          <p key={name} className="flex flex-wrap items-center gap-x-3">
            <span className="inline-flex overflow-hidden rounded-sm border border-term-line" aria-hidden="true">
              {[p.bg, p.text, p.green, p.cyan, p.yellow, p.magenta].map((col, i) => (
                <span key={i} className="inline-block h-3.5 w-3.5" style={{ background: col }} />
              ))}
            </span>
            <span className="inline-block w-24">
              <Cmd run={`theme ${name}`}>{name}</Cmd>
            </span>
            <Dim>{THEMES[name][env.lang]}</Dim>
            {name === current && <span className="text-term-green">● {t('actual', 'current')}</span>}
          </p>
        )
      })}
      <p className="pt-1 text-term-dim">
        {t('¿No te decides? ', "Can't decide? ")}
        <Cmd>theme random</Cmd>
      </p>
    </div>
  )
}

function levenshtein(a: string, b: string) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) dp[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return dp[a.length][b.length]
}

function download(href: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = href.split('/').pop() ?? 'cv.pdf'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

const OPEN_TARGETS: Record<string, string> = {
  github: links.github,
  linkedin: links.linkedin,
  email: `mailto:${links.email}`,
  phone: links.phone,
}

/** Abre un enlace. Los mailto: y tel: van en la misma pestaña para no dejar una en blanco. */
function openLink(href: string) {
  if (/^(mailto|tel):/.test(href)) location.href = href
  else window.open(href, '_blank', 'noopener')
}

/** Ejecuta una línea y devuelve lo que se imprime (o null si no imprime nada). */
export function execute(line: string, ctx: Ctx): Render | null {
  const [rawName = '', ...args] = line.trim().split(/\s+/)
  const name = rawName.toLowerCase()
  const arg = args.join(' ')

  switch (name) {
    case '':
      return null
    case 'help':
    case '?':
    case 'man':
      return (env) => <Help env={env} />
    case 'whoami':
      return (env) => <Whoami env={env} />
    case 'about':
      return (env) => <About env={env} />
    case 'experience':
    case 'exp':
    case 'work': {
      if (!arg) return (env) => <ExperienceList env={env} />
      if (arg === '--all' || arg === '-a')
        return (env) => (
          <div className="space-y-5">
            {env.c.jobs.map((j) => (
              <JobDetail key={j.id} job={j} env={env} />
            ))}
          </div>
        )
      return (env) => {
        const n = Number(arg)
        const job = Number.isInteger(n) ? env.c.jobs[n - 1] : env.c.jobs.find((j) => j.id === arg.toLowerCase() || j.company.toLowerCase() === arg.toLowerCase())
        if (job) return <JobDetail job={job} env={env} />
        return (
          <Err>
            experience: {arg}: {tr(env)('no existe. Opciones: ', 'not found. Options: ')}
            {env.c.jobs.map((j) => j.id).join(', ')}
          </Err>
        )
      }
    }
    case 'projects':
    case 'project':
      if (!arg) return (env) => <ProjectList env={env} />
      return (env) => {
        const p = env.c.projects.find((x) => x.id === arg.toLowerCase().replace(/\/$/, ''))
        if (p) return <ProjectDetail p={p} env={env} />
        return (
          <Err>
            projects: {arg}: {tr(env)('no existe. Opciones: ', 'not found. Options: ')}
            {env.c.projects.map((x) => x.id).join(', ')}
          </Err>
        )
      }
    case 'skills':
      return (env) => <Skills env={env} />
    case 'education':
    case 'languages':
      return (env) => <Education env={env} />
    case 'contact':
      return (env) => <Contact env={env} />
    case 'hire':
    case 'hireme':
      return (env) => <Contact env={env} intro={<p className="text-term-green">✔ {tr(env)('Excelente decisión. Así me encuentras:', 'Great call. Here is how to reach me:')}</p>} />
    case 'cv':
    case 'resume': {
      const l = arg === 'en' || arg === 'es' ? arg : ctx.lang
      download(links.cv[l])
      return (env) => (
        <p>
          <span className="text-term-green">↓</span> {tr(env)('Descargando', 'Downloading')}{' '}
          <Ext href={links.cv[l]} download>
            cv-{l}.pdf
          </Ext>
          <Dim> {tr(env)('(si no empieza, haz clic en el enlace)', "(click the link if it doesn't start)")}</Dim>
        </p>
      )
    }
    case 'ls':
    case 'll':
    case 'dir': {
      const path = resolvePath(ctx.cwd, args.find((a) => !a.startsWith('-')))
      if (isDir(path)) return () => <Listing path={path} />
      if (fileRender(path)) return () => <p>{path.split('/').pop()}</p>
      return (env) => <Err>ls: {tr(env)('no existe', 'cannot access')} '{arg}'</Err>
    }
    case 'cd': {
      const path = resolvePath(ctx.cwd, arg)
      if (isDir(path)) {
        ctx.setCwd(path)
        return null
      }
      if (path === '/' || path.startsWith('/')) return (env) => <Err>cd: {tr(env)('permiso denegado', 'permission denied')}: {arg}</Err>
      if (fileRender(path)) return (env) => <Err>cd: {tr(env)('no es una carpeta', 'not a directory')}: {arg}</Err>
      return (env) => <Err>cd: {tr(env)('no existe la carpeta', 'no such directory')}: {arg}</Err>
    }
    case 'pwd':
      return () => <p>{ctx.cwd.replace('~', '/home/juan')}</p>
    case 'cat':
    case 'less':
    case 'more': {
      if (!arg) return (env) => <Err>cat: {tr(env)('falta el archivo. Prueba', 'missing file. Try')} cat about.md</Err>
      const path = resolvePath(ctx.cwd, arg)
      if (isDir(path)) return (env) => <Err>cat: {arg}: {tr(env)('es una carpeta', 'is a directory')}</Err>
      const r = fileRender(path)
      if (r === 'binary')
        return (env) => (
          <p>
            <span className="text-term-yellow">cat: {arg}: {tr(env)('archivo binario', 'binary file')}.</span> {tr(env)('Usa', 'Use')}{' '}
            <Cmd run={`open ${path}`}>{`open ${path}`}</Cmd>
          </p>
        )
      if (r) return r
      return (env) => <Err>cat: {arg}: {tr(env)('no existe el archivo', 'no such file')}</Err>
    }
    case 'tree':
      return () => <Tree />
    case 'open':
    case 'xdg-open': {
      const key = arg.toLowerCase()
      if (Object.hasOwn(OPEN_TARGETS, key)) {
        openLink(OPEN_TARGETS[key])
        return (env) => (
          <p>
            {tr(env)('Abriendo', 'Opening')} <Ext href={OPEN_TARGETS[key]}>{OPEN_TARGETS[key].replace(/^(https:\/\/|mailto:|tel:)/, '')}</Ext>
          </p>
        )
      }
      const path = resolvePath(ctx.cwd, arg)
      if (fileRender(path) === 'binary') {
        window.open(cvHref(path), '_blank', 'noopener')
        return (env) => (
          <p>
            {tr(env)('Abriendo', 'Opening')} <Ext href={cvHref(path)}>{path.split('/').pop()}</Ext>
          </p>
        )
      }
      return (env) => (
        <Err>
          open: {arg || '?'}: {tr(env)('prueba con', 'try')} github, linkedin, email, phone {tr(env)('o', 'or')} cv/cv-es.pdf
        </Err>
      )
    }
    case 'lang': {
      if (arg === 'es' || arg === 'en') {
        ctx.setLang(arg)
        return (env) => <p className="text-term-green">✔ {tr(env)('Idioma: español', 'Language: English')}</p>
      }
      return (env) => (
        <p>
          {tr(env)('Idioma actual:', 'Current language:')} <span className="text-term-yellow">{env.lang}</span>. {tr(env)('Uso:', 'Usage:')}{' '}
          <Cmd>lang es</Cmd> <Dim>|</Dim> <Cmd>lang en</Cmd>
        </p>
      )
    }
    case 'gui':
    case 'modern':
    case 'exit':
    case 'logout':
    case 'startx':
      ctx.setMode('modern')
      return (env) => <p className="text-term-dim">{tr(env)('Cambiando a la vista moderna…', 'Switching to the modern view…')}</p>
    case 'clear':
    case 'cls':
      ctx.clear()
      return null
    case 'history':
      return () => (
        <div>
          {ctx.history.map((h, i) => (
            <p key={i}>
              <span className="inline-block w-10 text-right text-term-dim">{i + 1}</span> <Cmd run={h}>{h}</Cmd>
            </p>
          ))}
        </div>
      )
    case 'date': {
      const at = new Date()
      return (env) => (
        <p>
          {at.toLocaleString(env.lang === 'es' ? 'es-CO' : 'en-US', { timeZone: 'America/Bogota', dateStyle: 'full', timeStyle: 'medium' })}{' '}
          <Dim>(Neiva, UTC-5)</Dim>
        </p>
      )
    }
    case 'echo': {
      // Como en una shell real: se respetan los espacios y se quitan las comillas de los extremos.
      const text = line.trim().slice(rawName.length).trim().replace(/^(["'])(.*)\1$/, '$2')
      return () => <p className="min-h-[1lh] break-words whitespace-pre-wrap">{text}</p>
    }
    case 'theme':
    case 'themes':
    case 'color':
    case 'colors': {
      if (!arg || arg === 'list' || arg === 'ls') return (env) => <ThemeList env={env} />
      let name = arg.toLowerCase()
      if (name === 'random') {
        const options = THEME_NAMES.filter((n) => n !== savedTheme())
        name = options[Math.floor(Math.random() * options.length)]
      }
      if (!isTheme(name))
        return (env) => (
          <p>
            <span className="text-term-red">theme: {arg}: {tr(env)('no existe', 'not found')}.</span> {tr(env)('Opciones:', 'Options:')} {THEME_NAMES.join(', ')}
          </p>
        )
      const chosen: ThemeName = name
      switchTheme(chosen)
      return (env) => (
        <p>
          <span className="text-term-green">✔</span> {tr(env)('Tema', 'Theme')} <span className="text-term-yellow">{chosen}</span>
          <Dim> — {THEMES[chosen][env.lang]}</Dim>
        </p>
      )
    }
    case 'neofetch':
    case 'fastfetch':
      return (env) => <Neofetch env={env} />
    case 'curl':
    case 'http':
    case 'wget': {
      const verbose = args.includes('-v') || args.includes('-i')
      const target = args.find((a) => !a.startsWith('-'))
      if (!target)
        return (env) => (
          <div>
            <p>
              {tr(env)('Uso:', 'Usage:')} curl [-v] &lt;endpoint&gt;
            </p>
            <p className="text-term-dim">{tr(env)('Endpoints disponibles:', 'Available endpoints:')}</p>
            {ENDPOINTS.map((e) => (
              <p key={e} className="pl-2">
                <span className="text-term-green">GET</span> <Cmd run={`curl ${e}`}>{e}</Cmd>
              </p>
            ))}
          </div>
        )
      let path = target.replace(/^https?:\/\/[^/]+/, '')
      path = '/' + path.replace(/^\/+|\/+$/g, '')
      const at = new Date()
      return (env) => <Curl path={path} env={env} verbose={verbose} at={at} />
    }
    case 'git':
      if (args[0] === 'log') return (env) => <GitLog env={env} oneline={args.includes('--oneline')} />
      if (args[0] === 'status')
        return (env) => (
          <div>
            <p>On branch main</p>
            <p className="text-term-green">{tr(env)('Tu rama está al día con "origin/main".', "Your branch is up to date with 'origin/main'.")}</p>
            <p className="text-term-dim">{tr(env)('nada que commitear, buscando el siguiente reto', 'nothing to commit, looking for the next challenge')}</p>
          </div>
        )
      if (args[0] === 'blame') return () => <p>{links.githubLabel} — Juan Camilo Barranco 💚</p>
      return (env) => (
        <p>
          {tr(env)('Prueba', 'Try')} <Cmd>git log</Cmd>, <Cmd>git log --oneline</Cmd> {tr(env)('o', 'or')} <Cmd>git status</Cmd>
        </p>
      )
    case 'banner':
      return () => <Banner />
    case 'reboot':
    case 'mvn':
    case './mvnw':
    case 'restart':
      ctx.reboot()
      return null
    case 'sudo': {
      const sub = arg.toLowerCase()
      if (/^hire(-me|me| me)?\b|^hire juan/.test(sub))
        return (env) => (
          <Contact
            env={env}
            intro={
              <div>
                <p className="text-term-dim">[sudo] password for recruiter: ********</p>
                <p className="text-term-green">✔ {tr(env)('Acceso concedido. La mejor decisión del día.', 'Access granted. Best decision of the day.')}</p>
              </div>
            }
          />
        )
      if (sub.startsWith('rm')) return (env) => <Err>{tr(env)('Buen intento 🙂. Este portafolio es inmutable, como un buen record de Java.', 'Nice try 🙂. This portfolio is immutable, like a good Java record.')}</Err>
      return (env) => (
        <p>
          <span className="text-term-red">{tr(env)('recruiter no está en el archivo sudoers. Este incidente será reportado.', 'recruiter is not in the sudoers file. This incident will be reported.')}</span>{' '}
          <Dim>{tr(env)('(pista:', '(hint:')}</Dim> <Cmd>sudo hire-me</Cmd>
          <Dim>)</Dim>
        </p>
      )
    }
    case 'rm':
      return (env) => <Err>rm: {tr(env)('permiso denegado: este portafolio es de solo lectura', 'permission denied: this portfolio is read-only')}</Err>
    case 'java':
      return () => (
        <div>
          <p>openjdk version "21.0.5" 2024-10-15 LTS</p>
          <p>OpenJDK Runtime Environment Temurin-21.0.5+11 (build 21.0.5+11-LTS)</p>
          <p>OpenJDK 64-Bit Server VM Temurin-21.0.5+11 (build 21.0.5+11-LTS, mixed mode, sharing)</p>
        </div>
      )
    case 'vim':
    case 'vi':
    case 'nano':
    case 'emacs':
      return (env) => <p className="text-term-yellow">{tr(env)('Si entras a vim nunca vas a salir. Mejor usa ', "If you open vim you'll never get out. Use ")}<Cmd>cat</Cmd>.</p>
    case 'ifconfig':
    case 'ip':
      return () => (
        <div>
          <p>eth0: flags=4163&lt;UP,BROADCAST,RUNNING,OPEN_TO_WORK&gt; mtu 1500</p>
          <p className="pl-4">inet 2.9273 -75.2819 (Neiva, CO) tz UTC-5</p>
        </div>
      )
    default: {
      const guess = ALL_COMMAND_NAMES.map((n) => [n, levenshtein(name, n)] as const).sort((a, b) => a[1] - b[1])[0]
      return (env) => (
        <div>
          <p className="text-term-red">zsh: command not found: {rawName}</p>
          <p className="text-term-dim">
            {guess && guess[1] <= 2 && (
              <>
                {tr(env)('¿Quisiste decir ', 'Did you mean ')}
                <Cmd>{guess[0]}</Cmd>? ·{' '}
              </>
            )}
            {tr(env)('Escribe ', 'Type ')}
            <Cmd>help</Cmd>
            {tr(env)(' para ver los comandos.', ' to see all commands.')}
          </p>
        </div>
      )
    }
  }
}

/** Autocompletado con Tab: devuelve la línea completada y las opciones si hay varias. */
export function complete(line: string, cwd: string): { line: string; options: string[] } {
  const parts = line.trimStart().split(/\s+/)
  if (parts.length <= 1) {
    const matches = ALL_COMMAND_NAMES.filter((n) => n.startsWith(parts[0].toLowerCase()) && !n.startsWith('.'))
    if (matches.length === 1) return { line: matches[0] + ' ', options: [] }
    return { line: commonPrefix(matches, line), options: matches }
  }
  const cmd = parts[0].toLowerCase()
  const current = parts[parts.length - 1]
  const before = parts.slice(0, -1).join(' ') + ' '
  let candidates: string[] = []

  if (['ls', 'cd', 'cat', 'open', 'less', 'more', 'tree'].includes(cmd)) {
    const slash = current.lastIndexOf('/')
    const dirPart = slash >= 0 ? current.slice(0, slash + 1) : ''
    const dir = resolvePath(cwd, dirPart || '.')
    candidates = (DIRS[dir] ?? []).map((n) => dirPart + n)
    if (cmd === 'cd') candidates = candidates.filter((n) => n.endsWith('/'))
    if (cmd === 'open' && !dirPart) candidates = [...Object.keys(OPEN_TARGETS), ...candidates]
  } else if (cmd === 'experience' || cmd === 'exp') candidates = ['freelance', 'avantech', 'sigma', '--all']
  else if (cmd === 'projects') candidates = ['taskflow', 'consultorio']
  else if (cmd === 'lang' || cmd === 'cv') candidates = ['es', 'en']
  else if (cmd === 'curl') candidates = [...ENDPOINTS, '-v']
  else if (cmd === 'git') candidates = ['log', 'status', 'blame']
  else if (['theme', 'themes', 'color', 'colors'].includes(cmd)) candidates = [...THEME_NAMES, 'random']
  else if (cmd === 'sudo') candidates = ['hire-me']

  const matches = candidates.filter((n) => n.startsWith(current))
  if (matches.length === 1) return { line: before + matches[0] + (matches[0].endsWith('/') ? '' : ' '), options: [] }
  if (matches.length > 1) return { line: before + commonPrefix(matches, current), options: matches }
  return { line, options: [] }
}

function commonPrefix(words: string[], fallback: string) {
  if (!words.length) return fallback
  let prefix = words[0]
  for (const w of words) while (!w.startsWith(prefix)) prefix = prefix.slice(0, -1)
  return prefix.length >= fallback.length ? prefix : fallback
}
