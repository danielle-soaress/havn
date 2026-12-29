import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createSimulation, reachedLimit } from '@/domain/alerts/alerts-simulation'
import type { Alert } from '@/domain/alerts/alerts'

const marina = { id: 'a0000000-0000-4000-8000-000000000001', name: 'Marina' }
const at = (minutes: number) => new Date(minutes * 60_000)
const waiting: Alert = {
  id: 'a',
  pointId: 'point',
  status: 'new',
  assignedTo: null,
  caseId: null,
  createdAt: at(0),
  detectedAt: at(0),
  waitingSince: at(0),
  unitNotifiedAt: null,
  orgNotifiedAt: null,
  assignedAt: null,
  helpCalledAt: null,
  confirmedAt: null,
  fromOtherUnit: false,
}

describe('reachedLimit', () => {
  it('notifies the unit again after 3 min and the other units after 5 min', () => {
    expect(reachedLimit(waiting, at(2.9))).toBeNull()
    expect(reachedLimit(waiting, at(3))).toBe('unit_notified')
    const notified = { ...waiting, unitNotifiedAt: at(3) }
    expect(reachedLimit(notified, at(4.9))).toBeNull()
    expect(reachedLimit(notified, at(5))).toBe('org_notified')
    expect(reachedLimit({ ...notified, orgNotifiedAt: at(5) }, at(30))).toBeNull()
  })

  it('returns an alert after 10 min, unless the operator called for help', () => {
    const mine: Alert = { ...waiting, status: 'acknowledged', assignedTo: 'marina', assignedAt: at(0) }
    expect(reachedLimit(mine, at(9.9))).toBeNull()
    expect(reachedLimit(mine, at(10))).toBe('returned_to_unit')
    expect(reachedLimit({ ...mine, helpCalledAt: at(1) }, at(60))).toBeNull()
  })
})

describe('createSimulation', () => {
  beforeEach(() => void vi.useFakeTimers())
  afterEach(() => void vi.useRealTimers())

  const play = async (scene: Parameters<typeof createSimulation>[0]) => {
    const simulation = createSimulation(scene, 1)
    simulation.start(marina)
    await vi.advanceTimersByTimeAsync(1500)
    return simulation
  }

  it('brings the new alert and lets the operator handle it until the end', async () => {
    const simulation = await play('alone')
    expect(await simulation.takeAlert('alert-9')).toMatchObject({ status: 'acknowledged', assignedTo: marina.id })
    await simulation.recordEmergencyCall('alert-9', '190')
    expect((await simulation.loadDetails('alert-9', new Map())).events.map(({ type }) => type)).toEqual([
      'signal_confirmed',
      'acknowledged',
      'snapshots_viewed',
      'police_called',
    ])
    expect((await simulation.finishCase('alert-9', 'ended')).map(({ status }) => status)).toEqual(['ended'])
  })

  it('plays the scene where someone takes the alert first', async () => {
    const simulation = await play('taken-first')
    const { assignedTo } = await simulation.takeAlert('alert-11')
    expect(await simulation.operatorName(assignedTo!)).toBe('Paula')
  })

  it('joins another camera and splits it again', async () => {
    const simulation = await play('during-another')
    const joined = await simulation.markAsSameCase('alert-3')
    expect(joined.map(({ id, caseId }) => [id, caseId])).toEqual([['alert-2', 'alert-2'], ['alert-3', 'alert-2']])
    expect(await simulation.markAsAnotherCase('alert-3')).toMatchObject([{ id: 'alert-3', status: 'new', caseId: null }])
  })

  it('answers a request for a new image', async () => {
    const simulation = await play('during-another')
    await simulation.requestSnapshot('alert-2')
    await vi.advanceTimersByTimeAsync(4000)
    const { snapshots, events } = await simulation.loadDetails('alert-2', new Map())
    expect(snapshots.at(-1)?.requestId).toBe(events.at(-1)?.requestId)
  })
})
