import type { Confirmation, Preset, TrackTrace } from '@havn/sfh-detector'
import { DownloadSimpleIcon, RecordIcon } from '@phosphor-icons/react'
import { useRef, useState, type ReactNode } from 'react'
import { CaseRecorder } from '@/domain/detection/recording.ts'
import { Select } from '@/shared/components/Select.tsx'
import { Button } from '@/shared/components/ui/button.tsx'
import { downloadJson } from '@/shared/lib/download.ts'
import { themeColor } from '@/shared/theme/themeColor.ts'
import { DEFAULT_PRESET } from '../config.ts'
import { useCamera } from '../hooks/useCamera.ts'
import { useDetection } from '../hooks/useDetection.ts'
import { usePauses } from '../hooks/usePauses.ts'
import { useWakeLock } from '../hooks/useWakeLock.ts'
import { drawOverlay } from '../lib/drawOverlay.ts'
import CameraPicker from './CameraPicker.tsx'
import CameraStage from './CameraStage.tsx'
import TracePanel from './TracePanel.tsx'

const MARK_MS = 2000
const LOG_SIZE = 10

const PRESETS: { value: Preset; label: string }[] = [
  { value: 'standard', label: 'Padrão: sinal + mão fechada por 3 s' },
  { value: 'repetitions', label: 'Repetições: sinal 3 vezes' },
]

function TestModeScreen() {
  const camera = useCamera()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [overlayColors] = useState(() => ({ hand: themeColor('brand'), mark: themeColor('detection-mark') }))
  const marksRef = useRef<Confirmation[]>([])
  const recorderRef = useRef<CaseRecorder | null>(null)

  const [preset, setPreset] = useState<Preset>(DEFAULT_PRESET)
  const [trace, setTrace] = useState<readonly TrackTrace[]>([])
  const [log, setLog] = useState<Confirmation[]>([])
  const [recording, setRecording] = useState<{ frames: number; ms: number } | null>(null)

  const on = camera.status === 'on'
  useWakeLock(on)
  const pauses = usePauses(on)

  const detection = useDetection(camera.videoRef, camera.stream, preset, ({ t_ms, hands, confirmations, trace }) => {
    const video = camera.videoRef.current
    if (!video) return
    if (confirmations.length > 0) {
      marksRef.current = [...marksRef.current, ...confirmations]
      setLog((old) => [...confirmations, ...old].slice(0, LOG_SIZE))
    }
    marksRef.current = marksRef.current.filter((c) => t_ms - c.t_ms < MARK_MS)
    setTrace(trace)
    drawOverlay(canvasRef.current, video, hands, marksRef.current, overlayColors)

    const recorder = recorderRef.current
    if (recorder) {
      recorder.add({ t_ms, hands })
      setRecording({ frames: recorder.frameCount, ms: recorder.durationMs })
    }
  })

  const changePreset = (chosen: Preset) => {
    setPreset(chosen)
    setLog([])
  }

  const toggleRecording = () => {
    const video = camera.videoRef.current
    const recorder = recorderRef.current
    if (recorder) {
      recorderRef.current = null
      setRecording(null)
      if (recorder.frameCount > 0) {
        const recordedCase = recorder.toCase(new Date())
        downloadJson(`${recordedCase.name}.json`, recordedCase)
      }
    } else if (video) {
      recorderRef.current = new CaseRecorder(
        preset,
        { width: video.videoWidth, height: video.videoHeight },
        camera.mirrored,
      )
      setRecording({ frames: 0, ms: 0 })
    }
  }

  const running = on && detection.ready

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 px-6 py-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="mr-auto flex items-center gap-2 text-lg font-semibold">
          Modo de teste
          <span className="rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning-foreground">
            só neste aparelho
          </span>
        </h1>
        <Select
          label="Confirmação"
          value={preset}
          disabled={recording !== null}
          onChange={(value) => changePreset(value as Preset)}
        >
          {PRESETS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </Select>
        <CameraPicker
          cameras={camera.cameras}
          cameraId={camera.cameraId}
          disabled={camera.status === 'opening' || recording !== null}
          onChange={(id) => void camera.open(id)}
        />
        <Button variant={recording ? 'destructive' : 'outline'} onClick={toggleRecording} disabled={!running}>
          {recording ? <DownloadSimpleIcon data-icon="inline-start" /> : <RecordIcon data-icon="inline-start" />}
          {recording ? `Parar e baixar · ${(recording.ms / 1000).toFixed(0)} s` : 'Gravar caso'}
        </Button>
      </div>

      {detection.error && <p className="text-sm text-destructive">O detector não iniciou: {detection.error}</p>}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(300px,2fr)]">
        <CameraStage
          videoRef={camera.videoRef}
          canvasRef={canvasRef}
          mirrored={camera.mirrored}
          status={camera.status}
          error={camera.error}
          onStart={() => void camera.open()}
        >
          {on && !detection.ready && !detection.error && (
            <p className="absolute top-3 left-3 rounded-full bg-background/80 px-3 py-1 text-xs">Carregando o detector…</p>
          )}
        </CameraStage>

        <div className="flex flex-col gap-4">
          <Card title="O que o detector vê">
            <TracePanel trace={trace} showCount={preset === 'repetitions'} />
          </Card>

          <Card title="Confirmações">
            {log.length === 0 ? (
              <Empty>Nenhuma ainda.</Empty>
            ) : (
              <ol className="flex flex-col gap-1 text-sm tabular-nums">
                {log.map((c) => (
                  <li key={`${c.t_ms}-${c.track_id}`} className="flex flex-wrap gap-x-2">
                    <span>{new Date(performance.timeOrigin + c.t_ms).toLocaleTimeString()}</span>
                    <span className="text-muted-foreground">mão {c.track_id}</span>
                    <span className="text-muted-foreground">
                      caixa {[c.hand_box.x, c.hand_box.y, c.hand_box.w, c.hand_box.h].map((v) => v.toFixed(2)).join(', ')}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card title="Pausas">
            {pauses.length === 0 ? (
              <Empty>Nenhuma. A detecção para quando a página fica escondida.</Empty>
            ) : (
              <ol className="flex flex-col gap-1 text-sm tabular-nums">
                {pauses.map((p) => (
                  <li key={p.from.getTime()}>
                    {p.from.toLocaleTimeString()} → {p.to ? p.to.toLocaleTimeString() : 'agora'}
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </main>
  )
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-border bg-card p-4">
      <h2 className="mb-3 text-sm font-medium">{title}</h2>
      {children}
    </section>
  )
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="text-sm text-muted-foreground">{children}</p>
}

export default TestModeScreen
