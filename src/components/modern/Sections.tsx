import { useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, GraduationCap, Languages, Mail } from 'lucide-react'
import { usePrefs } from '../../lib/prefs'
import { links, type Project } from '../../data/content'
import { Rich } from '../../lib/rich'
import { GithubIcon, LinkedinIcon } from '../icons'
import { Chip, Reveal, SectionHeading, spotlight } from './primitives'
import { AgendaVisual, KanbanVisual } from './Visuals'

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'
const strong = 'font-medium text-zinc-100'

export function About() {
  const { c, t } = usePrefs()
  return (
    <section id="about" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <SectionHeading index="01" title={t.sections.about} />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5 text-lg leading-relaxed text-zinc-400">
            {c.about.map((p, i) => (
              <Reveal key={i} delay={i * 80}>
                <p>
                  <Rich text={p} strongClass={strong} />
                </p>
              </Reveal>
            ))}
          </div>
          <Reveal delay={120}>
            <dl className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.07] bg-white/[0.02]">
              {c.facts.map((f) => (
                <div key={f.label} className="flex flex-col gap-0.5 px-5 py-4">
                  <dt className="font-mono text-[11px] tracking-wider text-zinc-500 uppercase">{f.label}</dt>
                  <dd className="text-zinc-200">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export function Experience() {
  const { c, t } = usePrefs()
  return (
    <section id="experience" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <SectionHeading index="02" title={t.sections.experience} subtitle={t.sections.experienceSub} />
        <ol className="relative space-y-6 sm:space-y-8">
          <span className="absolute top-3 bottom-3 left-[7px] w-px bg-gradient-to-b from-emerald-400/50 via-white/10 to-transparent sm:left-[11px]" aria-hidden="true" />
          {c.jobs.map((job) => (
            <li key={job.id} className="relative pl-8 sm:pl-12">
              <span className="absolute top-7 left-0 grid size-[15px] place-items-center sm:size-[23px]" aria-hidden="true">
                {job.current && <span className="animate-pulse-ring absolute size-2.5 rounded-full bg-emerald-400" />}
                <span className={`relative size-2.5 rounded-full ring-4 ring-zinc-950 ${job.current ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
              </span>
              <Reveal>
                <article
                  onMouseMove={spotlight}
                  className="spotlight rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.12] sm:p-7"
                >
                  <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white sm:text-xl">{job.role}</h3>
                      <p className="mt-0.5 text-zinc-400">
                        <span className="text-emerald-300">{job.company}</span>
                        {job.mode && <span className="text-zinc-500"> · {job.mode}</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs text-zinc-500 sm:pt-1.5">
                      {job.current && <Chip tone="accent">{t.current}</Chip>}
                      <span className="whitespace-nowrap">{job.period}</span>
                    </div>
                  </header>
                  <p className="mt-3 text-sm text-zinc-500 italic">{job.summary}</p>
                  <ul className="mt-5 space-y-2.5">
                    {job.bullets.map((b, i) => (
                      <li key={i} className="flex gap-3 text-[15px] leading-relaxed text-zinc-400">
                        <span className="mt-[11px] h-px w-3 shrink-0 bg-emerald-400/60" aria-hidden="true" />
                        <span>
                          <Rich text={b} strongClass={strong} />
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-1.5">
                    {job.stack.map((s) => (
                      <Chip key={s}>{s}</Chip>
                    ))}
                  </div>
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Projects() {
  const { c, t } = usePrefs()
  const [featured, ...rest] = c.projects
  return (
    <section id="projects" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <SectionHeading index="03" title={t.sections.projects} subtitle={t.sections.projectsSub} />
        <Reveal>
          <ProjectCard project={featured} visual={<KanbanVisual />} badge={t.featured} wide />
        </Reveal>
        {rest.map((p) => (
          <Reveal key={p.id} className="mt-6">
            <ProjectCard project={p} visual={<AgendaVisual />} badge={p.note} wide reverse />
          </Reveal>
        ))}
        <Reveal className="mt-6">
          <a
            href={links.github}
            target="_blank"
            rel="noreferrer"
            onMouseMove={spotlight}
            className="spotlight group flex flex-col gap-4 rounded-2xl border border-dashed border-white/[0.12] p-6 transition-colors hover:border-emerald-400/40 sm:flex-row sm:items-center sm:p-8"
          >
            <GithubIcon className="size-9 shrink-0 text-zinc-500 transition-colors group-hover:text-white" />
            <div className="flex-1">
              <p className="flex items-center gap-1.5 text-lg font-semibold text-white">
                {t.moreOnGithub}
                <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
              </p>
              <p className="mt-1 text-sm text-zinc-500">{t.moreOnGithubSub}</p>
            </div>
            <p className="font-mono text-sm text-emerald-400/80">{links.githubLabel}</p>
          </a>
        </Reveal>
      </div>
    </section>
  )
}

function ProjectCard({ project: p, visual, badge, wide = false, reverse = false }: { project: Project; visual: React.ReactNode; badge?: string; wide?: boolean; reverse?: boolean }) {
  return (
    <article
      onMouseMove={spotlight}
      className={`spotlight h-full overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.02] transition-colors hover:border-white/[0.12] ${
        wide ? `grid grid-cols-1 gap-8 p-6 sm:p-8 lg:gap-12 lg:p-10 ${reverse ? 'lg:grid-cols-[1fr_1.1fr]' : 'lg:grid-cols-[1.1fr_1fr]'}` : 'flex flex-col gap-8 p-6 sm:p-8'
      }`}
    >
      <div className={wide ? (reverse ? 'order-2' : 'order-2 lg:order-1') : 'order-2'}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`font-semibold tracking-tight text-white ${wide ? 'text-3xl sm:text-4xl' : 'text-2xl'}`}>{p.name}</h3>
          {badge && <Chip tone="accent">{badge}</Chip>}
        </div>
        <p className="mt-2 text-zinc-300">{p.tagline}</p>
        <p className="mt-4 text-[15px] leading-relaxed text-zinc-400">{p.description}</p>

        <dl className="mt-6 grid grid-cols-3 gap-3">
          {p.numbers.map((n) => (
            <div key={n.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
              <dt className="sr-only">{n.label}</dt>
              <dd className="font-mono text-base font-semibold text-white sm:text-lg">{n.value}</dd>
              <dd className="text-[11px] leading-tight text-zinc-500 sm:text-xs">{n.label}</dd>
            </div>
          ))}
        </dl>

        {wide && (
          <ul className="mt-6 space-y-2.5">
            {p.bullets.map((b, i) => (
              <li key={i} className="flex gap-3 text-sm leading-relaxed text-zinc-400">
                <span className="mt-[9px] h-px w-3 shrink-0 bg-emerald-400/60" aria-hidden="true" />
                <span>
                  <Rich text={b} strongClass={strong} />
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-6 flex flex-wrap gap-1.5">
          {(wide ? p.stack : p.stack.slice(0, 6)).map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap gap-2">
          {p.links.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                i === 0 ? 'bg-white text-zinc-950 hover:bg-emerald-300' : 'border border-white/15 text-zinc-200 hover:border-white/30 hover:bg-white/[0.04]'
              }`}
            >
              {l.href.includes('github.com') && <GithubIcon className="size-3.5" />}
              {l.label}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>

      <div className={wide ? (reverse ? 'order-1 self-center' : 'order-1 self-center lg:order-2') : 'order-1'}>
        {visual}
        <div className="mt-4 flex flex-wrap gap-1.5">
          {p.features.map((f) => (
            <span key={f} className="rounded-full bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-400">
              {f}
            </span>
          ))}
        </div>
      </div>
    </article>
  )
}

export function Skills() {
  const { c, t } = usePrefs()
  return (
    <section id="skills" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <SectionHeading index="04" title={t.sections.skills} subtitle={t.sections.skillsSub} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {c.skills.map((g, i) => (
            <Reveal key={g.id} delay={(i % 4) * 70} className={g.id === 'backend' ? 'sm:col-span-2' : ['devops', 'frontend', 'methods'].includes(g.id) ? 'lg:col-span-2' : ''}>
              <div
                onMouseMove={spotlight}
                className="spotlight h-full rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.12]"
              >
                <h3 className="mb-4 flex items-center justify-between text-sm font-medium text-white">
                  {g.title}
                  <span className="font-mono text-xs text-zinc-600">{String(g.items.length).padStart(2, '0')}</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <span
                      key={s}
                      className="rounded-md border border-white/[0.07] bg-zinc-900/60 px-2 py-1 text-[13px] text-zinc-300 transition-colors hover:border-emerald-400/40 hover:text-emerald-200"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-[1.6fr_1fr]">
          <Reveal>
            <div className="h-full rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6">
              <h3 className="mb-5 flex items-center gap-2 text-sm font-medium text-white">
                <GraduationCap className="size-4 text-emerald-400" aria-hidden="true" />
                {t.sections.education}
              </h3>
              <ul className="space-y-5">
                {c.education.map((e) => (
                  <li key={e.title} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <p className="text-zinc-100">{e.title}</p>
                      <p className="text-sm text-zinc-500">{e.place}</p>
                    </div>
                    <p className="font-mono text-xs whitespace-nowrap text-zinc-500">{e.period}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="h-full rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6">
              <h3 className="mb-5 flex items-center gap-2 text-sm font-medium text-white">
                <Languages className="size-4 text-emerald-400" aria-hidden="true" />
                {t.sections.languages}
              </h3>
              <ul className="space-y-4">
                {c.languages.map((l, i) => (
                  <li key={l.name}>
                    <div className="flex items-baseline justify-between">
                      <span className="text-zinc-100">{l.name}</span>
                      <span className="text-sm text-zinc-500">{l.level}</span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div className={`h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 ${i === 0 ? 'w-full' : 'w-1/2'}`} />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { t, lang } = usePrefs()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      location.href = `mailto:${links.email}`
    }
  }

  return (
    <section id="contact" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-gradient-to-b from-white/[0.04] to-transparent px-6 py-14 text-center sm:px-12 sm:py-20">
            <div className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[600px] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[100px]" aria-hidden="true" />
            <p className="relative mb-3 font-mono text-xs tracking-widest text-emerald-400/80">05</p>
            <h2 className="relative text-4xl font-semibold tracking-tight text-white sm:text-6xl">{t.sections.contact}</h2>
            <p className="relative mx-auto mt-4 max-w-md text-zinc-400">{t.sections.contactSub}</p>

            <div className="relative mx-auto mt-10 flex max-w-md items-center gap-1 rounded-full border border-white/10 bg-zinc-950/80 p-1.5 pl-5">
              <Mail className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
              <a href={`mailto:${links.email}`} className="min-w-0 flex-1 truncate text-left font-mono text-[13px] text-zinc-200 hover:text-white sm:text-sm">
                {links.email}
              </a>
              <button
                type="button"
                onClick={copy}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-medium text-zinc-950 transition-colors hover:bg-emerald-300"
              >
                {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
                <span aria-live="polite">{copied ? t.copied : t.copy}</span>
              </button>
            </div>

            <div className="relative mt-6 flex flex-wrap justify-center gap-2">
              <ContactLink href={links.linkedin} icon={<LinkedinIcon className="size-4" />} label="LinkedIn" />
              <ContactLink href={links.github} icon={<GithubIcon className="size-4" />} label="GitHub" />
              <ContactLink href={links.cv[lang]} icon={<Download className="size-4" aria-hidden="true" />} label={t.hero.downloadCv} download />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function ContactLink({ href, icon, label, download = false }: { href: string; icon: React.ReactNode; label: string; download?: boolean }) {
  return (
    <a
      href={href}
      target={download ? undefined : '_blank'}
      rel="noreferrer"
      download={download || undefined}
      className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 transition-colors hover:border-white/25 hover:bg-white/[0.04] hover:text-white"
    >
      {icon}
      {label}
    </a>
  )
}

export function Footer() {
  const { t, c, setMode } = usePrefs()
  return (
    <footer className="border-t border-white/[0.06] py-8">
      <div className={`${wrap} flex flex-col items-center justify-between gap-3 text-sm text-zinc-500 sm:flex-row`}>
        <p>
          © {new Date().getFullYear()} {c.name}
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>{t.footer}</span>
          <button type="button" onClick={() => setMode('terminal')} className="hidden cursor-pointer font-mono text-xs text-zinc-600 hover:text-emerald-300 sm:inline">
            {t.footerTerminal}
          </button>
        </p>
      </div>
    </footer>
  )
}
