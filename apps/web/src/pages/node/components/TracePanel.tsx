import { gestureRules, type TrackClass, type TrackTrace } from '@havn/sfh-detector'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'

const FINGERS = ['index', 'middle', 'ring', 'pinky'] as const

const { palm_thumb_in: pose1, fist_over_thumb: pose2 } = gestureRules.poses

const CLASS_ACCENTS: Record<TrackClass, string> = {
  palm_thumb_in: 'border-l-violet-400',
  fist_over_thumb: 'border-l-amber-400',
  none: 'border-l-border',
  absent: 'border-l-border opacity-60',
}


function TracePanel({ trace, showCount }: { trace: readonly TrackTrace[]; showCount: boolean }) {
  const { t } = useTranslation()
  if (trace.length === 0) return <p className="text-sm text-muted-foreground">{t('node.trace.empty')}</p>

  return (
    <div className="flex flex-col gap-3">
      {trace.map((track) => (
        <article
          key={track.track_id}
          className={cn('rounded-control border-l-4 bg-muted/40 px-4 py-3', CLASS_ACCENTS[track.track_class])}
        >
          <h3 className="text-sm font-semibold">
            {t('node.trace.hand', { id: track.track_id, pose: t(`node.trace.poses.${track.track_class}`) })}
          </h3>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t('node.trace.phase', { phase: t(`node.trace.phases.${track.phase}`) })}
            {showCount && ` · ${t('node.trace.signals', { total: track.count })}`}
          </p>

          {track.measures && (
            <dl className="mt-3 grid gap-2 text-sm tabular-nums">
              <Measure
                term={t('node.trace.fingerRatios')}
                hint={t('node.trace.fingerRatiosHint', {
                  extended: pose1.finger_extended_ratio_min,
                  curled: pose2.finger_curled_ratio_max,
                })}
              >
                {track.measures.finger_ratios.map((r, i) => (
                  <span key={i} title={t(`node.trace.fingers.${FINGERS[i]}`)} className={fingerColor(r)}>
                    {r.toFixed(2)}
                  </span>
                ))}
              </Measure>
              <Measure
                term={t('node.trace.thumbAcross')}
                hint={t('node.trace.thumbAcrossHint', { min: pose1.thumb_across_min })}
              >
                <span className={passColor(track.measures.thumb_across >= pose1.thumb_across_min)}>
                  {track.measures.thumb_across.toFixed(2)}
                </span>
              </Measure>
              <Measure
                term={t('node.trace.thumbToPalm')}
                hint={t('node.trace.thumbToPalmHint', { max: pose1.thumb_to_palm_center_max })}
              >
                <span className={passColor(track.measures.thumb_to_palm_center <= pose1.thumb_to_palm_center_max)}>
                  {track.measures.thumb_to_palm_center.toFixed(2)}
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
  if (ratio >= pose1.finger_extended_ratio_min) return 'text-success'
  if (ratio <= pose2.finger_curled_ratio_max) return 'text-brand'
  return 'text-muted-foreground'
}

function passColor(ok: boolean): string {
  return ok ? 'text-success' : 'text-destructive'
}

export default TracePanel
