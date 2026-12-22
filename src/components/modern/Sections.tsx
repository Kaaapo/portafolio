import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, Check, Copy, Download, Mail, Phone } from 'lucide-react'
import { usePrefs } from '../../lib/prefs'
import { links, type Project } from '../../data/content'
import { caseStudies } from '../../data/flows'
import { Rich } from '../../lib/rich'
import { GithubIcon, LinkedinIcon } from '../icons'
import { CaseStudy } from './CaseStudy'
import { BulletList, Chip, Reveal, SectionHeading, strong, wrap } from './primitives'
import { AgendaVisual, KanbanVisual } from './Visuals'

const section = 'scroll-mt-16 py-16 sm:py-24'

export function About() {
  const { c, t } = usePrefs()
  return (
    <section id="about" className={section}>
      <div className={wrap}>
        <SectionHeading path="about" title={t.sections.about} />
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1.5fr_1fr]">
          <Reveal className="max-w-2xl space-y-5 text-lg leading-relaxed text-body">
            {c.about.map((p, i) => (
              <p key={i}>
                <Rich text={p} strongClass={strong} />
              </p>
            ))}
          </Reveal>
          <Reveal delay={80}>
            <dl className="divide-y divide-line-strong border-y border-line-strong">
              {c.facts.map((f) => (
                <div key={f.label} className="py-3.5">
                  <dt className="text-sm text-mute">{f.label}</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{f.value}</dd>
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
  const cases = new Set(caseStudies.map((s) => s.jobId))
  return (
    <section id="experience" className="scroll-mt-16 border-t border-line pt-16 sm:pt-24">
      <div className={`${wrap} pb-16 sm:pb-20`}>
        <SectionHeading path="experience" title={t.sections.experience} subtitle={t.sections.experienceSub} />
        <ol className="divide-y divide-line-strong border-y border-line-strong">
          {c.jobs.map((job) => {
            const own = cases.has(job.id)
            return (
              <li key={job.id}>
                <Reveal className="grid gap-x-8 gap-y-3 py-6 md:grid-cols-[12rem_1fr_auto]">
                  <div className="flex flex-wrap items-center gap-2 self-start font-mono text-[13px] text-mute md:pt-1">
                    <span>{job.period}</span>
                    {job.current && <Chip tone="mint">{t.current}</Chip>}
                  </div>
                  <div className="max-w-2xl">
                    <h3 className="text-xl font-bold text-ink">{job.company}</h3>
                    <p className="mt-0.5 font-medium text-ink">{[job.role, job.mode].filter(Boolean).join(' · ')}</p>
                    <p className="mt-2 leading-relaxed text-body">{job.summary}</p>
                    {!own && <BulletList items={job.bullets} render={(b) => <Rich text={b} strongClass={strong} />} className="mt-4 space-y-3" />}
                  </div>
                  <a href={own ? `#${job.id}` : '#consultorio'} className="inline-flex items-center gap-1.5 self-start text-[15px] font-semibold text-accent underline-offset-4 hover:underline md:pt-1">
                    {own ? t.flow.see : t.flow.seeProject}
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </a>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
      {caseStudies.map((s) => (
        <CaseStudy key={s.jobId} data={s} />
      ))}
    </section>
  )
}

export function Projects() {
  const { c, t } = usePrefs()
  const visuals: Record<string, React.ReactNode> = { taskflow: <KanbanVisual />, consultorio: <AgendaVisual /> }
  return (
    <section id="projects" className={section}>
      <div className={wrap}>
        <SectionHeading path="projects" title={t.sections.projects} subtitle={t.sections.projectsSub} />
        <div className="space-y-16 sm:space-y-20">
          {c.projects.map((p, i) => (
            <Reveal key={p.id}>
              <ProjectCard project={p} visual={visuals[p.id]} badge={p.note ?? (i === 0 ? t.featured : undefined)} reverse={i % 2 === 1} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function ProjectCard({ project: p, visual, badge, reverse }: { project: Project; visual: React.ReactNode; badge?: string; reverse: boolean }) {
  return (
    <article id={p.id} className={`grid scroll-mt-24 grid-cols-1 gap-8 lg:gap-14 ${reverse ? 'lg:grid-cols-[1fr_1.15fr]' : 'lg:grid-cols-[1.15fr_1fr]'}`}>
      <div className={`min-w-0 ${reverse ? 'lg:order-2' : ''}`}>
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-3xl font-bold tracking-tight text-ink">{p.name}</h3>
          {badge && <Chip tone="mint">{badge}</Chip>}
        </div>
        <p className="mt-2 text-lg font-medium text-ink">{p.tagline}</p>
        <p className="mt-3 leading-relaxed text-body">{p.description}</p>
        <BulletList items={p.bullets} render={(b) => <Rich text={b} strongClass={strong} />} className="mt-6 space-y-3" />
        <div className="mt-6 flex flex-wrap gap-1.5">
          {p.stack.map((s) => (
            <Chip key={s}>{s}</Chip>
          ))}
        </div>
        {p.links.length > 0 && (
          <div className="mt-7 flex flex-wrap gap-2">
            {p.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-page transition-colors hover:bg-ink">
                {l.label}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>

      <div className={`min-w-0 self-start rounded-2xl p-5 sm:p-8 ${reverse ? 'bg-band-mint lg:order-1' : 'bg-band-sky'}`}>
        {visual}
        <ul className="mt-6 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-medium text-ink">
          {p.features.map((f) => (
            <li key={f} className="flex items-center gap-1.5">
              <Check className="size-3.5 text-mint-ink" aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export function Skills() {
  const { c, t } = usePrefs()
  return (
    <section id="skills" className={`${section} bg-ground`}>
      <div className={wrap}>
        <SectionHeading path="skills" title={t.sections.skills} subtitle={t.sections.skillsSub} />
        <Reveal>
          <dl className="divide-y divide-line-strong border-y border-line-strong">
            {c.skills.map((g) => (
              <div key={g.id} className="grid gap-x-8 gap-y-3 py-5 md:grid-cols-[15rem_1fr]">
                <dt className="font-bold text-ink md:pt-1">{g.title}</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {g.items.map((s) => (
                    <span key={s} className="rounded-md border border-line-strong bg-surface px-2.5 py-1 text-[15px] text-ink">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 gap-12 md:grid-cols-[1.6fr_1fr]">
          <Reveal>
            <h3 className="mb-4 text-xl font-bold text-ink">{t.sections.education}</h3>
            <ul className="space-y-4">
              {c.education.map((e) => (
                <li key={e.title}>
                  <p className="font-semibold text-ink">{e.title}</p>
                  <p className="text-body">{e.place}</p>
                  <p className="mt-0.5 font-mono text-[13px] text-mute">{e.period}</p>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={60}>
            <h3 className="mb-4 text-xl font-bold text-ink">{t.sections.languages}</h3>
            <ul className="space-y-4">
              {c.languages.map((l) => (
                <li key={l.name}>
                  <p className="font-semibold text-ink">{l.name}</p>
                  <p className="text-body">{l.level}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { t, lang } = usePrefs()
  return (
    <section id="contact" className={`${section} bg-band-sky`}>
      <div className={wrap}>
        <SectionHeading method="POST" path="messages" title={t.sections.contact} subtitle={t.sections.contactSub} />
        <Reveal>
          <div className="grid gap-3 lg:grid-cols-2">
            <CopyRow href={`mailto:${links.email}`} text={links.email} copyLabel={t.copyEmail} icon={<Mail className="size-5" aria-hidden="true" />} />
            <CopyRow href={links.phone} text={links.phoneLabel} copyLabel={t.copyPhone} icon={<Phone className="size-5" aria-hidden="true" />} />
          </div>
          <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3">
            <ContactLink href={links.linkedin} icon={<LinkedinIcon className="size-4" />} label="LinkedIn" />
            <ContactLink href={links.github} icon={<GithubIcon className="size-4" />} label="GitHub" />
            <ContactLink href={links.cv[lang]} icon={<Download className="size-4" aria-hidden="true" />} label={t.hero.downloadCv} download />
          </div>
        </Reveal>
      </div>
    </section>
  )
}

function CopyRow({ href, text, copyLabel, icon }: { href: string; text: string; copyLabel: string; icon: React.ReactNode }) {
  const { t } = usePrefs()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      location.href = href
    }
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-line-strong bg-surface p-2 pl-4">
      <span className="shrink-0 text-accent">{icon}</span>
      <a href={href} className="min-w-0 flex-1 py-2 text-[15px] font-semibold break-all text-ink underline-offset-4 hover:underline sm:text-lg">
        {text}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? t.copied : copyLabel}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-accent p-3 text-sm font-semibold text-page transition-colors hover:bg-ink sm:px-4 sm:py-2.5"
      >
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        <span className="hidden sm:inline" aria-live="polite">
          {copied ? t.copied : t.copy}
        </span>
      </button>
    </div>
  )
}

function ContactLink({ href, icon, label, download = false }: { href: string; icon: React.ReactNode; label: string; download?: boolean }) {
  return (
    <a href={href} target={download ? undefined : '_blank'} rel="noreferrer" download={download || undefined} className="inline-flex items-center gap-2 py-1 font-semibold text-ink underline-offset-4 hover:text-accent hover:underline">
      {icon}
      {label}
    </a>
  )
}

export function Footer() {
  const { t, c, setMode } = usePrefs()
  return (
    <footer className="bg-page py-8">
      <div className={`${wrap} flex flex-col items-center justify-between gap-3 text-center text-sm text-mute sm:flex-row sm:text-left`}>
        <p>
          © {new Date().getFullYear()} {c.name}
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <span>{t.footer}</span>
          <button type="button" onClick={() => setMode('terminal')} className="hidden cursor-pointer underline-offset-4 hover:text-ink hover:underline sm:inline">
            {t.footerTerminal}
          </button>
        </p>
      </div>
    </footer>
  )
}
