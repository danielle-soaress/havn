import type { HandBox, Preset } from '@havn/sfh-detector'
import { deviceTime } from '@/shared/lib/clock.ts'
import type { CapturedSnapshot } from '../detection/snapshot.ts'
import { pointReport } from '../device/device-service.ts'
import * as signalsRepository from './signals-repository.ts'
import type { SnapshotFolder } from './signals-repository.ts'
import type { Position, Signal } from './signals.ts'

const BURST_STEP_MS = 2_000
const IMAGES_BEFORE = 2
const IMAGES_AFTER = 2

const KEEP_TRYING_MS = 24 * 3_600_000
const REQUEST_LIFETIME_MS = 60_000
const FIRST_RETRY_MS = 2_000
const LONGEST_RETRY_MS = 60_000
const MAX_UNSENT_SIGNALS = 50

const REFUSED_CODES = ['23514', 'PT403', 'PT404', 'PT409']

type Capture = () => Promise<CapturedSnapshot | null>

let unsent = 0
let device = new AbortController()

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function waitForNextTry(attempt: number, disconnected: AbortSignal): Promise<void> {
  const delay = Math.min(FIRST_RETRY_MS * 2 ** attempt, LONGEST_RETRY_MS) * (0.75 + Math.random() / 4)
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      window.removeEventListener('online', finish)
      disconnected.removeEventListener('abort', finish)
      resolve()
    }
    const timer = setTimeout(finish, delay)
    window.addEventListener('online', finish)
    disconnected.addEventListener('abort', finish)
  })
}

async function keepTrying(
  send: () => Promise<void>,
  { until, isRefused, disconnected }: { until: number; isRefused?: (code: string) => boolean; disconnected: AbortSignal },
): Promise<boolean> {
  for (let attempt = 0; deviceTime() < until && !disconnected.aborted; attempt += 1) {
    try {
      await send()
      return true
    } catch (error) {
      if (isRefused?.((error as { code?: string } | null)?.code ?? '')) return false
      await waitForNextTry(attempt, disconnected)
    }
  }
  return false
}

const folderOf = async (pointId: string): Promise<SnapshotFolder> => ({ orgId: (await pointReport()).orgId, pointId })
const wasRefused = (code: string) => REFUSED_CODES.includes(code)

async function sendSignal(
  pointId: string,
  signal: Signal,
  snapshot: CapturedSnapshot,
  others: Promise<CapturedSnapshot | null>[],
) {
  if (unsent >= MAX_UNSENT_SIGNALS) return
  unsent += 1
  const until = signal.detectedAt + KEEP_TRYING_MS
  const disconnected = device.signal
  try {
    const accepted = await keepTrying(
      async () => signalsRepository.submitSignal(await folderOf(pointId), signal, snapshot),
      { until, disconnected, isRefused: wasRefused },
    )
    if (!accepted) return
    for (const [index, other] of others.entries()) {
      const image = await other
      if (!image) continue
      await keepTrying(
        async () => signalsRepository.addSnapshot(await folderOf(pointId), signal.id, index + 2, image),
        { until, disconnected, isRefused: wasRefused },
      )
    }
  } finally {
    unsent -= 1
  }
}

export interface SignalWatch {
  confirm: (handBox: HandBox, preset: Preset, rulesVersion: string) => void
  stop: () => void
}

export function watchForSignals(pointId: string, capture: Capture, position: () => Position | null): SignalWatch {
  let recent: CapturedSnapshot[] = []
  let burstUntil = 0
  const keepRecent = setInterval(async () => {
    const snapshot = await capture().catch(() => null)
    if (snapshot) recent = [...recent, snapshot].slice(-(IMAGES_BEFORE + 1))
  }, BURST_STEP_MS)

  const lastImagesBefore = (detectedAt: number) =>
    recent
      .filter(({ capturedAt }) => detectedAt - capturedAt >= BURST_STEP_MS / 2)
      .slice(-IMAGES_BEFORE)
      .toReversed()

  const confirm = async (handBox: HandBox, preset: Preset, rulesVersion: string) => {
    const detectedAt = deviceTime()
    const inBurst = detectedAt < burstUntil
    const captured = capture().catch(() => null)
    const before = inBurst ? [] : lastImagesBefore(detectedAt).map((snapshot) => Promise.resolve(snapshot))
    const after = Array.from({ length: inBurst ? 0 : IMAGES_AFTER }, (_, index) =>
      wait((index + 1) * BURST_STEP_MS).then(capture).catch(() => null),
    )
    if (!inBurst) burstUntil = detectedAt + IMAGES_AFTER * BURST_STEP_MS

    const snapshot = await captured
    if (!snapshot) return
    const signal = { id: crypto.randomUUID(), detectedAt, handBox, preset, rulesVersion, position: position() }
    await sendSignal(pointId, signal, snapshot, [...before, ...after])
  }

  return {
    confirm: (...signal) => void confirm(...signal),
    stop: () => clearInterval(keepRecent),
  }
}

export function answerSnapshotRequests(pointId: string, capture: Capture): () => void {
  const answered = new Set<string>()

  const answer = async (requestId: string) => {
    const snapshot = await capture()
    if (!snapshot) return
    await keepTrying(
      async () => signalsRepository.sendRequestedSnapshot(await folderOf(pointId), requestId, snapshot),
      { until: snapshot.capturedAt + REQUEST_LIFETIME_MS, disconnected: device.signal, isRefused: wasRefused },
    )
  }

  return signalsRepository.subscribeToSnapshotRequests(async () => {
    const requests = await signalsRepository.loadSnapshotRequests(REQUEST_LIFETIME_MS).catch(() => [])
    for (const requestId of requests) {
      if (answered.has(requestId)) continue
      answered.add(requestId)
      void answer(requestId).catch(() => {})
    }
  })
}

export function discardUnsentSignals() {
  device.abort()
  device = new AbortController()
}
