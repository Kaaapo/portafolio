import { usePrefs } from '../../lib/prefs'
import { Rich } from '../../lib/rich'
import type { CaseStudy as Case } from '../../data/flows'
import { FlowExplorer } from './FlowExplorer'
import { BulletList, Chip, MethodBadge, Reveal, strong, wrap } from './primitives'

const TINT: Record<string, string> = { avantech: 'bg-band-lilac', sigma: 'bg-band-mint' }

/** Apartado propio de una empresa: qué era, cómo se hablaban backend y frontend, y qué hice. */
export function CaseStudy({ data }: { data: Case }) {
  const { c, lang, t } = usePrefs()
  const job = c.jobs.find((j) => j.id === data.jobId)
  if (!job) return null

  return (
    <article id={job.id} aria-labelledby={`${job.id}-title`} className={`scroll-mt-16 py-16 sm:py-24 ${TINT[job.id] ?? 'bg-ground'}`}>
      <div className={wrap}>
        <Reveal>
          <p className="mb-4 flex items-center gap-2 font-mono text-[13px] text-mute">
            <MethodBadge method="GET" />
            /api/v1/experience/{job.id}
          </p>
          <div className="grid gap-x-12 gap-y-5 lg:grid-cols-[1fr_1.2fr] lg:items-end">
            <div>
              <h3 id={`${job.id}-title`} className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
                {job.company}
              </h3>
              <p className="mt-3 font-semibold text-ink">{job.role}</p>
              <p className="mt-1 font-mono text-[13px] text-mute">{[job.period, job.mode].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="max-w-xl text-lg leading-relaxed">
              <p className="font-semibold text-ink">{job.summary}</p>
              <p className="mt-2 text-body">{data.intro[lang]}</p>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-10">
          <FlowExplorer flows={data.flows} />
        </Reveal>

        <Reveal className="mt-12">
          <h4 className="text-xl font-bold text-ink">{t.flow.did}</h4>
          <BulletList items={job.bullets} render={(b) => <Rich text={b} strongClass={strong} />} className="mt-5 grid gap-x-12 gap-y-5 md:grid-cols-2" />
          <h4 className="mt-10 text-xl font-bold text-ink">{t.flow.stack}</h4>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {job.stack.map((s) => (
              <Chip key={s}>{s}</Chip>
            ))}
          </div>
        </Reveal>
      </div>
    </article>
  )
}
