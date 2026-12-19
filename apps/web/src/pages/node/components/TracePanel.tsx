import { gestureRules, type Phase, type TrackClass, type TrackTrace } from '@havn/sfh-detector'

const CLASS_LABELS: Record<TrackClass, string> = {
  palm_thumb_in: 'Pose 1: mão aberta com o polegar dobrado',
  fist_over_thumb: 'Pose 2: mão fechada sobre o polegar',
  none: 'Nenhuma pose',
  absent: 'Fora da imagem',
}

const PHASE_LABELS: Record<Phase, string> = {
  idle: 'esperando a pose 1',
  open: 'pose 1 mantida: agora feche a mão',
  closed: 'mão fechada: segure',
}

const { palm_thumb_in: pose1, fist_over_thumb: pose2 } = gestureRules.poses

function TracePanel({ trace, showCount }: { trace: readonly TrackTrace[]; showCount: boolean }) {
  if (trace.length === 0) return <p>Nenhuma mão rastreada.</p>

  return (
    <div className="trace">
      {trace.map((t) => (
        <article key={t.track_id} className={`trace-track trace-${t.track_class}`}>
          <h3>
            Mão {t.track_id} · {CLASS_LABELS[t.track_class]}
          </h3>
          <p>
            Fase: {PHASE_LABELS[t.phase]}
            {showCount && ` · sinais contados: ${t.count}`}
          </p>
          {t.measures && (
            <dl>
              <dt>Dedos (razão)</dt>
              <dd>
                {t.measures.finger_ratios.map((r, i) => (
                  <span key={i} className={fingerState(r)}>
                    {r.toFixed(2)}
                  </span>
                ))}
                <small>
                  esticado ≥ {pose1.finger_extended_ratio_min} · dobrado ≤ {pose2.finger_curled_ratio_max}
                </small>
              </dd>
              <dt>Polegar cruzando a palma</dt>
              <dd>
                <span className={passes(t.measures.thumb_across >= pose1.thumb_across_min)}>
                  {t.measures.thumb_across.toFixed(2)}
                </span>
                <small>
                  pose 1 precisa ≥ {pose1.thumb_across_min} (0 no indicador, 1 no mindinho)
                </small>
              </dd>
              <dt>Polegar até o centro da palma</dt>
              <dd>
                <span className={passes(t.measures.thumb_to_palm_center <= pose1.thumb_to_palm_center_max)}>
                  {t.measures.thumb_to_palm_center.toFixed(2)}
                </span>
                <small>
                  pose 1 precisa ≤ {pose1.thumb_to_palm_center_max} (em tamanhos de mão)
                </small>
              </dd>
            </dl>
          )}
        </article>
      ))}
    </div>
  )
}

function fingerState(ratio: number): string {
  if (ratio >= pose1.finger_extended_ratio_min) return 'extended'
  if (ratio <= pose2.finger_curled_ratio_max) return 'curled'
  return 'between'
}

function passes(ok: boolean): string {
  return ok ? 'ok' : 'fail'
}

export default TracePanel
