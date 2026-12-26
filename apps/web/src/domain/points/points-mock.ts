import type { Location, Point, PointsData, Unit } from './points.ts'

const at = (time: string) => new Date(`2026-12-24T${time}`)
const mockNow = at('15:55')

const units: Unit[] = [
  { id: 'north-garage', name: 'Garagem Norte', parentId: null },
  { id: 'line-0110', name: 'Linha 0.110', parentId: 'north-garage' },
  { id: 'line-0204', name: 'Linha 0.204', parentId: 'north-garage' },
  { id: 'terminals', name: 'Terminais', parentId: null },
]

const locations: Location[] = [
  { id: 'bus-2041', name: 'Ônibus 2041', unitId: 'line-0110' },
  { id: 'bus-2056', name: 'Ônibus 2056', unitId: 'line-0110' },
  { id: 'bus-2078', name: 'Ônibus 2078', unitId: 'line-0110' },
  { id: 'bus-3012', name: 'Ônibus 3012', unitId: 'line-0204' },
  { id: 'central-terminal', name: 'Terminal Central', unitId: 'terminals', address: 'Av. Central, 1200 · Centro' },
  { id: 'remote-test', name: 'Teste remoto', unitId: null },
]

const buses = ['bus-2041', 'bus-2056', 'bus-2078', 'bus-3012']

const points: Point[] = [
  ...buses.flatMap((locationId) => [
    { id: `${locationId}-front`, name: 'Câmera dianteira', locationId, online: true, lastSeenAt: mockNow },
    { id: `${locationId}-rear`, name: 'Câmera traseira', locationId, online: true, lastSeenAt: mockNow },
  ]),
  { id: 'platform-1', name: 'Câmera da plataforma 1', locationId: 'central-terminal', online: false, lastSeenAt: at('12:40') },
  { id: 'platform-2', name: 'Câmera da plataforma 2', locationId: 'central-terminal', online: true, lastSeenAt: mockNow },
  { id: 'platform-3', name: 'Câmera da plataforma 3', locationId: 'central-terminal', online: true, lastSeenAt: mockNow },
  { id: 'marina-laptop', name: 'Notebook da Marina', locationId: 'remote-test', online: true, lastSeenAt: mockNow },
]

export const mockPoints: PointsData = { units, locations, points, checkedAt: mockNow }
