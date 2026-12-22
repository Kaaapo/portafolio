import { usePrefs } from '../../lib/prefs'

/** Mini tablero Kanban animado para la tarjeta de TaskFlow. */
export function KanbanVisual() {
  const { lang } = usePrefs()
  const cols = lang === 'es' ? ['Por hacer', 'En curso', 'Hecho'] : ['To do', 'In progress', 'Done']
  const cards: { w: string; tag: string }[][] = [
    [
      { w: 'w-4/5', tag: 'bg-[#7fb0f2]' },
      { w: 'w-3/5', tag: 'bg-[#a998e6]' },
    ],
    [{ w: 'w-2/3', tag: 'bg-[#f0a860]' }],
    [
      { w: 'w-3/4', tag: 'bg-[#6cbf8c]' },
      { w: 'w-1/2', tag: 'bg-[#7fb0f2]' },
    ],
  ]

  return (
    <div className="relative rounded-xl border border-line-strong bg-surface p-3" aria-hidden="true">
      <div className="mb-3 flex items-center gap-1.5">
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="size-2 rounded-full bg-line-strong" />
        <span className="ml-2 font-mono text-[10px] text-mute">Sprint 14 · board</span>
      </div>
      <div className="relative grid grid-cols-3 gap-2">
        {cols.map((col, i) => (
          <div key={col} className="min-h-40 rounded-lg bg-ground p-2">
            <p className="mb-2 flex items-center justify-between font-mono text-[10px] text-mute">
              <span className="truncate">{col}</span>
              <span>{cards[i].length}</span>
            </p>
            <div className="space-y-2">
              <div className="h-[44px]" />
              {cards[i].map((card, j) => (
                <MiniCard key={j} {...card} />
              ))}
            </div>
          </div>
        ))}
        {/* tarjeta que avanza por las columnas */}
        <div className="kanban-mover pointer-events-none absolute top-[31px] left-2 w-[calc((100%-16px)/3-16px)]">
          <MiniCard w="w-5/6" tag="bg-accent" highlight />
        </div>
      </div>
    </div>
  )
}

function MiniCard({ w, tag, highlight = false }: { w: string; tag: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-md border p-2 ${highlight ? 'border-accent bg-band-sky' : 'border-line bg-surface'}`}
    >
      <div className={`mb-1.5 h-1 w-6 rounded-full ${tag}`} />
      <div className={`h-1.5 rounded-full bg-line-strong ${w}`} />
      <div className="mt-1 h-1.5 w-2/5 rounded-full bg-line" />
    </div>
  )
}

/** Mini agenda con recordatorio de WhatsApp para la tarjeta del consultorio. */
export function AgendaVisual() {
  const { lang } = usePrefs()
  const days = lang === 'es' ? ['L', 'M', 'X', 'J', 'V'] : ['M', 'T', 'W', 'T', 'F']
  const slots: [number, number, number, string][] = [
    // día, fila inicial, alto, color
    [0, 0, 2, 'bg-sky border-sky-ink/40'],
    [1, 2, 1, 'bg-mint border-mint-ink/40'],
    [2, 1, 2, 'bg-lilac border-lilac-ink/40'],
    [3, 0, 1, 'bg-peach border-peach-ink/40'],
    [4, 2, 2, 'bg-sky border-sky-ink/40'],
    [0, 3, 1, 'bg-mint border-mint-ink/40'],
  ]
  return (
    <div className="relative rounded-xl border border-line-strong bg-surface p-3" aria-hidden="true">
      <div className="grid grid-cols-5 gap-1.5">
        {days.map((d, i) => (
          <p key={i} className="text-center font-mono text-[10px] text-mute">
            {d}
          </p>
        ))}
      </div>
      <div className="relative mt-2 h-40 sm:h-52">
        <div className="absolute inset-0 grid grid-cols-5 grid-rows-4 gap-1.5">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="rounded bg-ground" />
          ))}
        </div>
        <div className="relative grid h-full grid-cols-5 grid-rows-4 gap-1.5">
          {slots.map(([day, row, span, color], i) => (
            <div key={i} className={`rounded border ${color}`} style={{ gridColumn: day + 1, gridRow: `${row + 1} / span ${span}` }} />
          ))}
        </div>
      </div>
      <div className="whatsapp-pop absolute -right-2 -bottom-4 flex max-w-[210px] items-start gap-2 rounded-xl border border-line-strong bg-surface p-2.5 sm:-right-4">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#25d366] text-[11px] font-bold text-page">✓</span>
        <p className="text-[11px] leading-tight text-ink">
          {lang === 'es' ? 'Recordatorio: tu control es mañana a las 9:00 a. m.' : 'Reminder: your follow-up is tomorrow at 9:00 a.m.'}
        </p>
      </div>
    </div>
  )
}
