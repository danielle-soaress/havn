import type { HandBox, Preset } from '@havn/sfh-detector'
import { deviceTime } from '@/shared/lib/clock.ts'
import type { CapturedSnapshot } from '../detection/snapshot.ts'
import { pointAccess, type PointAccess } from '../device/device-service.ts'
import { rules } from '../rules.ts'
import * as signalsRepository from './signals-repository.ts'
import type { SnapshotFolder } from './signals-repository.ts'
import type { Position, Signal } from './signals.ts'

const BURST_STEP_MS = 2_000

const KEEP_TRYING_MS = rules.alertLimits.retryWindowHours.initial * 3_600_000
const REQUEST_LIFETIME_MS = rules.snapshots.requestValidSeconds * 1000
const FIRST_RETRY_MS = 2_000
const LONGEST_RETRY_MS = 60_000
const MAX_UNSENT_SIGNALS = 50

const REFUSED_CODES = ['23514', 'PT403', 'PT404', 'PT409']
const NO_ACCESS_CODES = ['42501', '403']

type Capture = () => Promise<CapturedSnapshot | null>

interface Connection {
  access: () => Promise<PointAccess | null>
  left: AbortController
  sending: Set<Promise<void>>
}

const openConnection = (): Connection => ({ access: pointAccess, left: new AbortController(), sending: new Set() })

let unsent = 0
let connection = openConnection()

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

function waitForNextTry(attempt: number, left: AbortSignal): Promise<void> {
  const delay = Math.min(FIRST_RETRY_MS * 2 ** attempt, LONGEST_RETRY_MS) * (0.75 + Math.random() / 4)
  return new Promise((resolve) => {
    const finish = () => {
      clearTimeout(timer)
      window.removeEventListener('online', finish)
      left.removeEventListener('abort', finish)
      resolve()
    }
    const timer = setTimeout(finish, delay)
    window.addEventListener('online', finish)
    left.addEventListener('abort', finish)
  })
}

const codeOf = (error: unknown) => {
  const { code, statusCode } = (error ?? {}) as { code?: string; statusCode?: string }
  return code ?? statusCode ?? ''
}

async function keepTrying(
  pointId: string,
  from: Connection,
  send: (folder: SnapshotFolder) => Promise<void>,
  until: number,
): Promise<boolean> {
  for (let attempt = 0; deviceTime() < until; attempt += 1) {
    try {
      const access = await from.access()
      if (!access) return false
      await send({ ...access, pointId })
      return true
    } catch (error) {
      const code = codeOf(error)
      if (REFUSED_CODES.includes(code) || (from.left.signal.aborted && NO_ACCESS_CODES.includes(code))) return false
      await waitForNextTry(attempt, from.left.signal)
    }
  }
  return false
}

async function sendSignal(
  pointId: string,
  from: Connection,
  signal: Signal,
  snapshot: CapturedSnapshot,
  others: Promise<CapturedSnapshot | null>[],
) {
  if (unsent >= MAX_UNSENT_SIGNALS) return
  unsent += 1
  const until = signal.detectedAt + KEEP_TRYING_MS
  try {
    const accepted = await keepTrying(
      pointId,
      from,
      (folder) => signalsRepository.submitSignal(folder, signal, snapshot),
      until,
    )
    if (!accepted) return
    for (const [index, other] of others.entries()) {
      const image = await other
      if (!image) continue
      await keepTrying(
        pointId,
        from,
        (folder) => signalsRepository.addSnapshot(folder, signal.id, index + 2, image),
        until,
      )
    }
  } finally {
    unsent -= 1
  }
}

export async function deliverUnsentSignals(access: PointAccess | null): Promise<void> {
  const { left, sending } = connection
  connection.access = async () => access
  connection = openConnection()
  left.abort()
  await Promise.allSettled(sending)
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
    if (snapshot) recent = [...recent, snapshot].slice(-(rules.snapshots.beforeSignal + 1))
  }, BURST_STEP_MS)

  const lastImagesBefore = (detectedAt: number) =>
    recent
      .filter(({ capturedAt }) => detectedAt - capturedAt >= BURST_STEP_MS / 2)
      .slice(-rules.snapshots.beforeSignal)
      .toReversed()

  const confirm = async (from: Connection, handBox: HandBox, preset: Preset, rulesVersion: string) => {
    const detectedAt = deviceTime()
    const inBurst = detectedAt < burstUntil
    const captured = capture().catch(() => null)
    const before = inBurst ? [] : lastImagesBefore(detectedAt).map((snapshot) => Promise.resolve(snapshot))
    const after = Array.from({ length: inBurst ? 0 : rules.snapshots.afterSignal }, (_, index) =>
      wait((index + 1) * BURST_STEP_MS).then(capture).catch(() => null),
    )
    if (!inBurst) burstUntil = detectedAt + rules.snapshots.afterSignal * BURST_STEP_MS

    const snapshot = await captured
    if (!snapshot) return
    const signal = { id: crypto.randomUUID(), detectedAt, handBox, preset, rulesVersion, position: position() }
    await sendSignal(pointId, from, signal, snapshot, [...before, ...after])
  }

  return {
    confirm: (...signal) => {
      const { sending } = connection
      const sent = confirm(connection, ...signal).finally(() => sending.delete(sent))
      sending.add(sent)
    },
    stop: () => clearInterval(keepRecent),
  }
}

export function answerSnapshotRequests(pointId: string, capture: Capture): () => void {
  const answered = new Set<string>()
  const from = connection

  const answer = async (requestId: string) => {
    const snapshot = await capture()
    if (!snapshot) return
    await keepTrying(
      pointId,
      from,
      (folder) => signalsRepository.sendRequestedSnapshot(folder, requestId, snapshot),
      snapshot.capturedAt + REQUEST_LIFETIME_MS,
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
