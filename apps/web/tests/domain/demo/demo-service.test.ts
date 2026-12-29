import { expect, it, vi } from 'vitest'
import * as demoRepository from '@/domain/demo/demo-repository'
import { loadDemoLimits } from '@/domain/demo/demo-service'

vi.mock('@/domain/demo/demo-repository')

const repository = vi.mocked(demoRepository)

it('returns the limits kept in the database', async () => {
  const limits = { points: 5, units: 2, operators: 5, alertsPerDay: 10, days: 7 }
  repository.loadDemoLimits.mockResolvedValue(limits)
  expect(await loadDemoLimits()).toEqual(limits)
})

it('returns nothing when the database does not answer, so the page still opens', async () => {
  repository.loadDemoLimits.mockRejectedValue(new Error('offline'))
  expect(await loadDemoLimits()).toBeNull()
})
