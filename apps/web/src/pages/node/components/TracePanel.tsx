import { gestureRules, type Phase, type TrackClass, type TrackTrace } from '@havn/sfh-detector'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const FINGERS = ['indicador', 'médio', 'anelar', 'mindinho']

const { palm_thumb_in: pose1, fist_over_thumb: pose2 } = gestureRules.poses

const CLASS_LABELS: Record<TrackClass, string> = {
  palm_thumb_in: 'Pose 1: mão aberta com o polegar dobrado',
  fist_over_thumb: 'Pose 2: mão fechada sobre o polegar',
  none: 'Nenhuma pose',
  absent: 'Fora da imagem',
}

const CLASS_ACCENTS: Record<TrackClass, string> = {
  palm_thumb_in: 'border-l-violet-400',
  fist_over_thumb: 'border-l-amber-400',
  none: 'border-l-border',
  absent: 'border-l-border opacity-60',
}

const PHASE_LABELS: Record<Phase, string> = {
  idle: 'esperando a pose 1',
  open: 'pose 1 mantida: agora feche a mão',
  closed: 'mão fechada: segure',
}


function TracePanel({ trace, showCount }: { trace: readonly TrackTrace[]; showCount: boolean }) {
  if (trace.length === 0) return <p className="text-sm text-muted-foreground">Nenhuma mão rastreada.</p>

  return (
    <div className="flex flex-col gap-3">
      {trace.map((t) => (
        <article
          key={t.track_id}
          className={cn('rounded-xl border-l-4 bg-muted/40 px-4 py-3', CLASS_ACCENTS[t.track_class])}
        >
          <h3 className="text-sm font-medium">
            Mão {t.track_id} · {CLASS_LABELS[t.track_class]}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Fase: {PHASE_LABELS[t.phase]}
            {showCount && ` · sinais contados: ${t.count}`}
          </p>

          {t.measures && (
            <dl className="mt-3 grid gap-2 text-sm tabular-nums">
              <Measure
                term="Dedos (razão)"
                hint={`esticado ≥ ${pose1.finger_extended_ratio_min} · dobrado ≤ ${pose2.finger_curled_ratio_max}`}
              >
                {t.measures.finger_ratios.map((r, i) => (
                  <span key={i} title={FINGERS[i]} className={fingerColor(r)}>
                    {r.toFixed(2)}
                  </span>
                ))}
              </Measure>
              <Measure
                term="Polegar cruzando a palma"
                hint={`pose 1 precisa ≥ ${pose1.thumb_across_min} (0 no indicador, 1 no mindinho)`}
              >
                <span className={passColor(t.measures.thumb_across >= pose1.thumb_across_min)}>
                  {t.measures.thumb_across.toFixed(2)}
                </span>
              </Measure>
              <Measure
                term="Polegar até o centro da palma"
                hint={`pose 1 precisa ≤ ${pose1.thumb_to_palm_center_max} (em tamanhos de mão)`}
              >
                <span className={passColor(t.measures.thumb_to_palm_center <= pose1.thumb_to_palm_center_max)}>
                  {t.measures.thumb_to_palm_center.toFixed(2)}
                </span>
              </Measure>
            </dl>
          )}
        </article>
      ))}
    </div>
  )
}

function Measure({ term, hint, children }: { term: string; hint: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{term}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-3">
        {children}
        <small className="text-xs text-muted-foreground/70">{hint}</small>
      </dd>
    </div>
  )
}

function fingerColor(ratio: number): string {
  if (ratio >= pose1.finger_extended_ratio_min) return 'text-emerald-400'
  if (ratio <= pose2.finger_curled_ratio_max) return 'text-sky-400'
  return 'text-muted-foreground'
}

function passColor(ok: boolean): string {
  return ok ? 'text-emerald-400' : 'text-rose-400'
}

export default TracePanel
