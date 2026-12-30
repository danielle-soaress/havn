import { currentTime, toServerTime } from '@/shared/lib/clock.ts'
import type { CapturedSnapshot } from '../detection/snapshot.ts'
import { pointSupabase, type PointSession } from '../device/device-repository.ts'
import type { Signal } from './signals.ts'

const SNAPSHOTS_BUCKET = 'snapshots'

export interface SnapshotFolder {
  session: PointSession
  orgId: string
  pointId: string
}

async function upload(folder: SnapshotFolder, id: string, number: number, { image }: CapturedSnapshot): Promise<string> {
  const path = `${folder.orgId}/${folder.pointId}/${id}/${number}.jpg`
  const { error } = await folder.session.storage
    .from(SNAPSHOTS_BUCKET)
    .upload(path, image, { contentType: 'image/jpeg' })
  const alreadyThere = error && 'statusCode' in error && error.statusCode === '409'
  if (error && !alreadyThere) throw error
  return path
}

export async function submitSignal(folder: SnapshotFolder, signal: Signal, snapshot: CapturedSnapshot): Promise<void> {
  const path = await upload(folder, signal.id, 1, snapshot)
  const { x, y, w, h } = signal.handBox
  await folder.session
    .rpc('submit_alert', {
      signal_id: signal.id,
      snapshot_path: path,
      evidence_hash: snapshot.hash,
      detected_at: toServerTime(signal.detectedAt).toISOString(),
      rules_version: signal.rulesVersion,
      preset: signal.preset,
      hand_box: { x, y, w, h },
      latitude: signal.position?.latitude,
      longitude: signal.position?.longitude,
      gps_accuracy_m: signal.position?.accuracyMeters,
    })
    .throwOnError()
}

export async function addSnapshot(
  folder: SnapshotFolder,
  signalId: string,
  number: number,
  snapshot: CapturedSnapshot,
): Promise<void> {
  const path = await upload(folder, signalId, number, snapshot)
  await folder.session
    .rpc('add_alert_snapshot', {
      signal_id: signalId,
      snapshot_path: path,
      evidence_hash: snapshot.hash,
      captured_at: toServerTime(snapshot.capturedAt).toISOString(),
    })
    .throwOnError()
}

export async function sendRequestedSnapshot(
  folder: SnapshotFolder,
  requestId: string,
  snapshot: CapturedSnapshot,
): Promise<void> {
  const path = await upload(folder, requestId, 1, snapshot)
  await folder.session
    .rpc('send_requested_snapshot', {
      request_id: requestId,
      snapshot_path: path,
      evidence_hash: snapshot.hash,
      captured_at: toServerTime(snapshot.capturedAt).toISOString(),
    })
    .throwOnError()
}

export function subscribeToSnapshotRequests(callback: () => void): () => void {
  const session = pointSupabase()
  const channel = session
    .channel(`requests-${crypto.randomUUID()}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'alert_events', filter: 'event_type=eq.snapshot_requested' },
      callback,
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') callback()
    })
  return () => void session.removeChannel(channel)
}

export async function loadSnapshotRequests(sinceMs: number): Promise<string[]> {
  const { data } = await pointSupabase()
    .from('alert_events')
    .select('payload')
    .eq('event_type', 'snapshot_requested')
    .gte('recorded_at', new Date(currentTime().getTime() - sinceMs).toISOString())
    .throwOnError()
  return data.flatMap(({ payload }) => (payload as { request_id?: string }).request_id ?? [])
}
