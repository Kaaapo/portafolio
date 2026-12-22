import { ArrowRight, Download, Mail, MapPin, Phone, SquareTerminal } from 'lucide-react'
import { usePrefs } from '../../lib/prefs'
import { links } from '../../data/content'
import { GithubIcon, LinkedinIcon } from '../icons'
import { MethodBadge, Reveal, wrap } from './primitives'

export function Hero() {
  const { c, t, lang, setMode } = usePrefs()

  return (
    <section id="top" className="bg-band-sky pt-28 pb-16 sm:pt-32 lg:pb-24">
      <div className={`${wrap} grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.1fr_1fr]`}>
        <Reveal>
          <p className="inline-flex rounded bg-mint px-2.5 py-1 text-sm font-semibold text-mint-ink">{c.availability}</p>

          <h1 className="mt-5 text-[2.5rem] leading-[1.05] font-bold tracking-tight text-ink sm:text-6xl lg:text-[3.3rem] xl:text-[3.7rem]">
            Juan Camilo
            <br />
            Barranco Tejada
          </h1>

          <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono">
            <span className="font-semibold text-accent sm:text-lg">{c.role}</span>
            <span className="inline-flex items-center gap-1 text-sm text-mute">
              <MapPin className="size-3.5" aria-hidden="true" />
              Neiva, CO
            </span>
          </p>

          <p className="mt-6 max-w-xl text-xl leading-snug font-medium text-ink sm:text-2xl">{c.tagline}</p>
          <p className="mt-3 max-w-xl leading-relaxed text-body">{c.intro}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#projects" className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-page transition-colors hover:bg-ink">
              {t.hero.seeProjects}
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <a
              href={links.cv[lang]}
              download
              className="inline-flex items-center gap-2 rounded-lg border border-line-strong bg-surface px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
            >
              <Download className="size-4" aria-hidden="true" />
              {t.hero.downloadCv}
            </a>
          </div>

          <div className="mt-5 -ml-2.5 flex items-center gap-1">
            <IconLink href={links.github} label="GitHub">
              <GithubIcon className="size-[18px]" />
            </IconLink>
            <IconLink href={links.linkedin} label="LinkedIn">
              <LinkedinIcon className="size-[17px]" />
            </IconLink>
            <IconLink href={`mailto:${links.email}`} label={links.email}>
              <Mail className="size-[18px]" aria-hidden="true" />
            </IconLink>
            <IconLink href={links.phone} label={links.phoneLabel}>
              <Phone className="size-[17px]" aria-hidden="true" />
            </IconLink>
          </div>
        </Reveal>

        <Reveal delay={100}>
          <ApiCard />
          <div className="mt-4 flex items-center gap-4 rounded-xl bg-sky px-5 py-4 text-ink">
            <p className="font-mono text-4xl font-bold tracking-tight">{c.years.value}</p>
            <p className="text-lg leading-tight font-medium">{c.years.label}</p>
          </div>
          <button
            type="button"
            onClick={() => setMode('terminal')}
            className="group mt-4 inline-flex cursor-pointer items-center gap-2 text-left text-sm text-body transition-colors hover:text-accent"
          >
            <SquareTerminal className="size-4 shrink-0" aria-hidden="true" />
            {t.hero.terminalHint}
            <kbd className="hidden rounded border border-line-strong bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink sm:inline">T</kbd>
          </button>
        </Reveal>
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
      className="grid size-10 place-items-center rounded-lg text-body transition-colors hover:bg-surface hover:text-accent"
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
    <div className="overflow-hidden rounded-xl border border-line-strong bg-surface font-mono text-[12.5px]">
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <MethodBadge method="GET" />
        <span className="truncate text-body">
          /api/v1/developers/<span className="font-semibold text-ink">juan-camilo</span>
        </span>
      </div>
      <div className="flex items-center gap-4 border-b border-line bg-ground px-4 py-2 text-[11.5px] text-mute">
        <span className="font-semibold text-mint-ink">200 OK</span>
        <span>12 ms</span>
        <span>application/json</span>
      </div>
      <pre className="px-4 py-4 leading-6 break-words whitespace-pre-wrap text-mute">
        <code>
          {'{\n'}
          {body.map(([k, v], i) => (
            // Sangría francesa: si un valor no cabe, continúa alineado bajo su clave.
            <span key={k} className="block pl-[4ch] -indent-[2ch]">
              <span className="text-accent">"{k}"</span>: <JsonValue v={v} />
              {i < body.length - 1 && ','}
            </span>
          ))}
          {'}'}
        </code>
      </pre>
    </div>
  )
}

function JsonValue({ v }: { v: string | string[] | boolean }) {
  if (typeof v === 'boolean') return <span className="text-peach-ink">{String(v)}</span>
  if (Array.isArray(v))
    return (
      <>
        [
        {v.map((item, i) => (
          <span key={item}>
            <span className="text-mint-ink">"{item}"</span>
            {i < v.length - 1 && ', '}
          </span>
        ))}
        ]
      </>
    )
  return <span className="text-mint-ink">"{v}"</span>
}
