import { useId, useState } from 'react'
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react'
import { usePrefs } from '../../lib/prefs'
import type { Actor, Flow, Step } from '../../data/flows'
import { MethodBadge } from './primitives'

type Kind = 'request' | 'response' | 'async'
const kindOf = (s: Step): Kind => s.kind ?? 'request'
const LINE: Record<Kind, string> = { request: 'text-accent', response: 'text-mint-ink', async: 'text-peach-ink' }

/** Operaciones de un caso: se elige una y se recorre su diagrama de secuencia paso a paso. */
export function FlowExplorer({ flows }: { flows: Flow[] }) {
  const { lang, t } = usePrefs()
  const [flowId, setFlowId] = useState(flows[0].id)
  const [active, setActive] = useState(0)
  const panelId = useId()
  const flow = flows.find((f) => f.id === flowId) ?? flows[0]
  const last = flow.steps.length - 1

  const choose = (id: string) => {
    if (id === flowId) return
    setFlowId(id)
    setActive(0)
  }

  return (
    <div>
      <p className="mb-4 max-w-3xl text-sm text-mute">{t.flow.note}</p>
      <div role="group" aria-label={t.flow.operations} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {flows.map((f) => {
          const on = f.id === flowId
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              aria-controls={panelId}
              onClick={() => choose(f.id)}
              className={`flex cursor-pointer flex-col items-start rounded-lg border-2 px-4 py-3 text-left transition-colors ${on ? 'border-accent bg-surface' : 'border-transparent bg-surface/60 hover:bg-surface'}`}
            >
              <span className="flex max-w-full items-center gap-2 font-mono text-xs text-mute">
                <MethodBadge method={f.method} />
                <span className="truncate">{f.path}</span>
              </span>
              <span className="mt-2 block leading-snug font-semibold text-ink">{f.title[lang]}</span>
            </button>
          )
        })}
      </div>

      <div id={panelId} className="mt-4 grid overflow-hidden rounded-xl border border-line-strong bg-surface lg:grid-cols-[1.55fr_1fr]">
        <Sequence key={flow.id} flow={flow} active={active} onSelect={setActive} />

        <div className="flex flex-col p-5 sm:p-6">
          {/* Todos los pasos ocupan la misma celda: el panel mide lo del más largo y no salta al avanzar. */}
          <div className="grid flex-1" aria-live="polite">
            {flow.steps.map((s, i) => (
              <StepDetail key={`${flow.id}-${i}`} step={s} index={i} total={flow.steps.length} actors={flow.actors} active={i === active} />
            ))}
          </div>

          <div className="mt-6 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActive((i) => Math.max(0, i - 1))}
              disabled={active === 0}
              aria-label={t.flow.prev}
              className="grid size-10 cursor-pointer place-items-center rounded-lg border border-line-strong text-ink transition-colors hover:bg-ground disabled:cursor-default disabled:opacity-35"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActive((i) => (i >= last ? 0 : i + 1))}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-semibold text-page transition-colors hover:bg-ink"
            >
              {active >= last ? t.flow.restart : t.flow.next}
              {active >= last ? <RotateCcw className="size-4" aria-hidden="true" /> : <ArrowRight className="size-4" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function StepDetail({ step: s, index, total, actors, active }: { step: Step; index: number; total: number; actors: Actor[]; active: boolean }) {
  const { lang, t } = usePrefs()
  const name = (id: string) => actors.find((a) => a.id === id)?.name[lang] ?? id
  const kind = kindOf(s)
  const code = typeof s.code === 'string' ? s.code : s.code[lang]
  return (
    <div className={`col-start-1 row-start-1 min-w-0 transition-opacity duration-200 ${active ? 'opacity-100' : 'invisible opacity-0'}`} aria-hidden={!active}>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-mute">
        <span>
          {t.flow.step} {index + 1} {t.flow.of} {total}
        </span>
        <span aria-hidden="true">·</span>
        {s.from === s.to ? (
          <span className="text-ink">
            {t.flow.inside} {name(s.from)}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-ink">
            {name(s.from)}
            <ArrowRight className={`size-3.5 ${LINE[kind]}`} aria-label="→" />
            {name(s.to)}
          </span>
        )}
      </p>
      <h4 className="mt-3 text-xl leading-snug font-bold text-ink">{s.title[lang]}</h4>
      <p className="mt-2 leading-relaxed text-body">{s.text[lang]}</p>
      <pre className="mt-4 rounded-lg bg-ground p-3.5 font-mono text-xs leading-5 break-words whitespace-pre-wrap text-ink">{code}</pre>
    </div>
  )
}

/** Diagrama de secuencia (en pantallas pequeñas basta con el panel del paso). */
function Sequence({ flow, active, onSelect }: { flow: Flow; active: number; onSelect: (i: number) => void }) {
  const { lang, t } = usePrefs()
  const n = flow.actors.length
  const center = (id: string) => ((flow.actors.findIndex((a) => a.id === id) + 0.5) / n) * 100
  const current = flow.steps[active]
  const kinds = [...new Set(flow.steps.map(kindOf))]

  return (
    <div className="hidden flex-col border-b border-line-strong p-5 md:flex lg:border-r lg:border-b-0">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {flow.actors.map((a) => {
          const on = current && (current.from === a.id || current.to === a.id)
          return (
            <div key={a.id} className={`rounded-lg px-1.5 py-2 text-center transition-colors duration-300 ${on ? 'bg-accent text-page' : 'bg-ground text-ink'}`}>
              <p className="text-[13px] leading-tight font-semibold">{a.name[lang]}</p>
              <p className={`mt-0.5 font-mono text-[10.5px] leading-tight ${on ? 'text-page/80' : 'text-mute'}`}>{a.tech}</p>
            </div>
          )
        })}
      </div>

      <div className="relative flex-1">
        {flow.actors.map((a) => (
          <span key={a.id} className="absolute inset-y-0 w-px bg-line-strong" style={{ left: `${center(a.id)}%` }} aria-hidden="true" />
        ))}
        <ol className="relative py-2">
          {flow.steps.map((s, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={i === active ? 'step' : undefined}
                aria-label={`${t.flow.step} ${i + 1}: ${s.title[lang]}`}
                className={`relative block h-[62px] w-full cursor-pointer rounded-lg transition-colors ${i === active ? 'bg-sky/60' : 'hover:bg-ground/70'}`}
              >
                <Message step={s} index={i} active={i === active} done={i < active} from={center(s.from)} to={center(s.to)} label={s.label[lang]} />
              </button>
            </li>
          ))}
        </ol>
      </div>

      {/* En los flujos de despliegue todas las flechas son iguales: la leyenda sobraría. */}
      <ul className={`flex-wrap gap-x-5 gap-y-1 border-t border-line pt-3 text-xs text-mute ${kinds.length > 1 ? 'flex' : 'hidden'}`}>
        {kinds.map((k) => (
          <li key={k} className="flex items-center gap-2">
            <svg width="22" height="6" className={LINE[k]} aria-hidden="true">
              <path d="M0 3h22" stroke="currentColor" strokeWidth="2" strokeDasharray={k === 'request' ? undefined : k === 'async' ? '2 3' : '5 3'} />
            </svg>
            {t.flow.legend[k]}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Message({ step, index, active, done, from, to, label }: { step: Step; index: number; active: boolean; done: boolean; from: number; to: number; label: string }) {
  const kind = kindOf(step)
  const tone = active || done ? LINE[kind] : 'text-idle'
  const text = active ? 'font-semibold text-ink' : done ? 'text-body' : 'text-mute'

  if (from === to)
    return (
      <span
        className={`absolute top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md border-2 bg-surface px-2 py-1 font-mono text-[11px] whitespace-nowrap transition-colors ${active ? 'border-accent' : 'border-line-strong'} ${text}`}
        // Un paso interno en la primera o la última columna no se sale del diagrama.
        style={{ left: `clamp(70px, ${from}%, calc(100% - 70px))` }}
      >
        <Num n={index + 1} />
        {label}
      </span>
    )

  const right = to > from
  return (
    <span className={`absolute inset-y-0 transition-colors ${tone}`} style={{ left: `${Math.min(from, to)}%`, width: `${Math.abs(to - from)}%` }}>
      <span className={`absolute top-[9px] left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded bg-surface px-1.5 font-mono text-[11px] leading-5 whitespace-nowrap ${text}`}>
        <Num n={index + 1} />
        {label}
      </span>
      <span className={`absolute inset-x-1 top-[42px] border-t-2 border-current ${kind === 'request' ? '' : kind === 'async' ? 'border-dotted' : 'border-dashed'}`} />
      <svg viewBox="0 0 8 10" className={`absolute top-[38px] h-2.5 w-2 ${right ? 'right-0.5' : 'left-0.5 rotate-180'}`} aria-hidden="true">
        <path d="M0 0l8 5-8 5z" fill="currentColor" />
      </svg>
      {active && <span className="packet absolute top-[38px] size-2.5 -translate-x-1/2 rounded-full bg-current" data-dir={right ? 'right' : 'left'} aria-hidden="true" />}
    </span>
  )
}

function Num({ n }: { n: number }) {
  return <span className="opacity-60">{n}</span>
}
