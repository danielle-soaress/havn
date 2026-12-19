import type { Preset } from '@havn/sfh-detector'
import Header from '@/shared/components/Header.tsx'
import './node.css'
import TracePanel from './components/TracePanel.tsx'
import { useHandDetection } from './hooks/useHandDetection.ts'

const PRESETS: { value: Preset; label: string }[] = [
  { value: 'standard', label: 'Padrão: sinal + mão fechada por 3 s' },
  { value: 'repetitions', label: 'Repetições: sinal 3 vezes' },
]

function Node() {
  const { videoRef, canvasRef, status, error, preset, setPreset, trace, log, start } = useHandDetection()

  return (
    <>
      <Header current="node" />
      <main className="node">
        <header className="node-header">
          <h1>Node · modo de teste</h1>
          <label>
            Modo de confirmação{' '}
            <select value={preset} onChange={(e) => setPreset(e.target.value as Preset)}>
              {PRESETS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          {status !== 'running' && (
            <button onClick={start} disabled={status === 'loading'}>
              {status === 'loading' ? 'Carregando…' : 'Ligar câmera'}
            </button>
          )}
        </header>

        {status === 'error' && <p className="node-error">Não foi possível iniciar: {error}</p>}

        <div className="node-body">
          <div className="node-stage">
            <video ref={videoRef} playsInline muted />
            <canvas ref={canvasRef} />
          </div>

          {status === 'running' && (
            <section className="node-log">
              <h2>O que o detector vê</h2>
              <TracePanel trace={trace} showCount={preset === 'repetitions'} />
              <h2>Confirmações</h2>
              {log.length === 0 ? (
                <p>Nenhuma ainda.</p>
              ) : (
                <ol>
                  {log.map((c) => (
                    <li key={`${c.t_ms}-${c.track_id}`}>
                      {new Date(performance.timeOrigin + c.t_ms).toLocaleTimeString()} · mão {c.track_id} · caixa{' '}
                      {[c.hand_box.x, c.hand_box.y, c.hand_box.w, c.hand_box.h].map((v) => v.toFixed(2)).join(', ')}
                    </li>
                  ))}
                </ol>
              )}
            </section>
          )}
        </div>
      </main>
    </>
  )
}

export default Node
