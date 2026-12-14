import { ArrowDown, ArrowRight, Download, Mail, MapPin, SquareTerminal } from 'lucide-react'
import { usePrefs } from '../../lib/prefs'
import { links } from '../../data/content'
import { GithubIcon, LinkedinIcon } from '../icons'
import { CountUp, Reveal } from './primitives'

export function Hero() {
  const { c, t, lang, setMode } = usePrefs()

  return (
    <section id="top" className="relative overflow-hidden pt-28 pb-16 sm:pt-36 lg:pb-24">
      {/* fondo */}
      <div className="bg-dots pointer-events-none absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[120px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-3 py-1 text-xs text-emerald-300">
              <span className="relative flex size-2">
                <span className="animate-pulse-ring absolute inline-flex size-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
              </span>
              {c.availability}
            </span>
          </Reveal>

          <Reveal delay={80}>
            <h1 className="mt-6 text-[2.6rem] leading-[1.05] font-semibold tracking-tight text-white sm:text-6xl lg:text-[3.3rem] xl:text-[3.7rem]">
              Juan Camilo
              <br />
              Barranco Tejada
            </h1>
          </Reveal>

          <Reveal delay={160}>
            <p className="mt-4 font-mono text-base text-zinc-400 sm:text-lg">
              <span className="text-gradient font-semibold">{c.role}</span>
              <span className="mx-2 text-zinc-700">/</span>
              <span className="inline-flex items-center gap-1 text-sm">
                <MapPin className="size-3.5" aria-hidden="true" />
                Neiva, CO
              </span>
            </p>
          </Reveal>

          <Reveal delay={240}>
            <p className="mt-7 max-w-xl text-xl leading-snug text-zinc-100 sm:text-2xl">{c.tagline}</p>
            <p className="mt-4 max-w-xl leading-relaxed text-zinc-400">{c.intro}</p>
          </Reveal>

          <Reveal delay={320}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                {t.hero.seeProjects}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <a
                href={links.cv[lang]}
                download
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/30 hover:bg-white/[0.04]"
              >
                <Download className="size-4" aria-hidden="true" />
                {t.hero.downloadCv}
              </a>
              <div className="flex items-center gap-1 sm:ml-2">
                <IconLink href={links.github} label="GitHub">
                  <GithubIcon className="size-[18px]" />
                </IconLink>
                <IconLink href={links.linkedin} label="LinkedIn">
                  <LinkedinIcon className="size-[17px]" />
                </IconLink>
                <IconLink href={`mailto:${links.email}`} label="Email">
                  <Mail className="size-[18px]" aria-hidden="true" />
                </IconLink>
              </div>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <button
              type="button"
              onClick={() => setMode('terminal')}
              className="group mt-8 inline-flex cursor-pointer items-center gap-2 font-mono text-xs text-zinc-500 transition-colors hover:text-emerald-300"
            >
              <SquareTerminal className="size-4" aria-hidden="true" />
              {t.hero.terminalHint}
              <kbd className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-zinc-400 group-hover:border-emerald-400/30">`</kbd>
            </button>
          </Reveal>
        </div>

        <Reveal delay={200}>
          <ApiCard />
        </Reveal>
      </div>

      {/* métricas */}
      <div className="relative mx-auto mt-16 max-w-6xl px-5 sm:mt-24 sm:px-8">
        <dl className="grid grid-cols-2 overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] lg:grid-cols-4">
          {c.stats.map((s, i) => (
            <Reveal
              key={s.label}
              delay={i * 90}
              className={`p-5 sm:p-7 ${i % 2 === 1 ? 'border-l border-white/[0.07]' : ''} ${i >= 2 ? 'border-t border-white/[0.07] lg:border-t-0' : ''} ${i === 2 ? 'lg:border-l' : ''}`}
            >
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-mono text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                <CountUp value={s.value} />
              </dd>
              <dd className="mt-1.5 text-sm text-zinc-500">{s.label}</dd>
            </Reveal>
          ))}
        </dl>
        <a href="#about" className="mx-auto mt-10 hidden w-fit text-zinc-600 transition-colors hover:text-zinc-300 sm:block" aria-label={t.nav.about}>
          <ArrowDown className="size-5 animate-bounce" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

function IconLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel="noreferrer"
      aria-label={label}
      title={label}
      className="grid size-10 place-items-center rounded-full text-zinc-400 transition-colors hover:bg-white/[0.06] hover:text-white"
    >
      {children}
    </a>
  )
}

/** Tarjeta tipo cliente HTTP con la "respuesta" de la API de Juan Camilo. */
function ApiCard() {
  const { c, lang } = usePrefs()
  const body: [string, string | string[] | boolean][] = [
    ['name', c.name],
    ['role', c.role],
    ['location', `${c.location} (UTC-5)`],
    ['experience', lang === 'es' ? '3+ años' : '3+ years'],
    ['core', ['Java 21', 'Spring Boot', 'WebFlux', 'RabbitMQ', 'Redis']],
    ['architecture', ['Hexagonal', 'Clean']],
    ['openToWork', true],
  ]

  return (
    <div className="relative">
      <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-emerald-400/30 via-white/5 to-cyan-400/20" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-2xl bg-zinc-950/95 font-mono text-[12.5px] shadow-2xl shadow-emerald-950/40 sm:text-[13px]">
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3">
          <span className="rounded bg-emerald-400/15 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-300">GET</span>
          <span className="truncate text-zinc-400">
            /api/v1/developers/<span className="text-zinc-200">juan-camilo</span>
          </span>
        </div>
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-2 text-[11px]">
          <span className="text-emerald-400">● 200 OK</span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-500">12 ms</span>
          <span className="text-zinc-600">·</span>
          <span className="text-zinc-500">application/json</span>
        </div>
        <pre className="overflow-x-auto px-4 py-4 leading-6 whitespace-pre-wrap break-words sm:whitespace-pre">
          <code>
            <span className="text-zinc-500">{'{'}</span>
            {'\n'}
            {body.map(([k, v], i) => (
              <span key={k}>
                {'  '}
                <span className="text-cyan-300">"{k}"</span>
                <span className="text-zinc-500">: </span>
                <JsonValue v={v} />
                {i < body.length - 1 && <span className="text-zinc-500">,</span>}
                {'\n'}
              </span>
            ))}
            <span className="text-zinc-500">{'}'}</span>
            <span className="animate-blink ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-emerald-400/80" />
          </code>
        </pre>
      </div>
    </div>
  )
}

function JsonValue({ v }: { v: string | string[] | boolean }) {
  if (typeof v === 'boolean') return <span className="text-orange-300">{String(v)}</span>
  if (Array.isArray(v))
    return (
      <>
        <span className="text-zinc-500">[</span>
        {v.map((item, i) => (
          <span key={item}>
            <span className="text-emerald-300">"{item}"</span>
            {i < v.length - 1 && <span className="text-zinc-500">, </span>}
          </span>
        ))}
        <span className="text-zinc-500">]</span>
      </>
    )
  return <span className="text-emerald-300">"{v}"</span>
}
