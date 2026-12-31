import { currentTime } from '@/shared/lib/clock.ts'
import * as pointsRepository from './points-repository.ts'
import type {
  AddPointsFailure,
  CameraSuggestion,
  Credential,
  CredentialFailure,
  Location,
  LocationType,
  LocationWithPoints,
  NewLocation,
  NewPoint,
  Point,
  PointConnection,
  PointsData,
  PointsFilter,
  Unit,
  UnitGroup,
  UnitInTree,
} from './points.ts'

const UNKNOWN_AFTER_MS = 10_000
const CREDENTIAL_PREFIX = 'hv_pt_'
const CREDENTIAL_ID_LENGTH = 12

export function unitTree(units: Unit[], parentId: string | null = null, depth = 0): UnitInTree[] {
  return units
    .filter((unit) => unit.parentId === parentId)
    .flatMap((unit) => [{ ...unit, depth }, ...unitTree(units, unit.id, depth + 1)])
}

export function locationsInUnit(locations: Location[], units: Unit[], unitId: string | null): Location[] {
  if (unitId === null) return locations
  const ids = new Set([unitId, ...unitTree(units, unitId).map((unit) => unit.id)])
  return locations.filter((location) => location.unitId !== null && ids.has(location.unitId))
}

export function isPointInUnits(
  pointId: string,
  unitIds: (string | null)[],
  { points, locations, units }: Pick<PointsData, 'points' | 'locations' | 'units'>,
): boolean {
  const point = points.find(({ id }) => id === pointId)
  const pointLocation = locations.filter(({ id }) => id === point?.locationId)
  return pointLocation.length === 0 || unitIds.some((unitId) => locationsInUnit(pointLocation, units, unitId).length > 0)
}

export function pointsInLocations(points: Point[], locations: Location[]): Point[] {
  const ids = new Set(locations.map((location) => location.id))
  return points.filter((point) => ids.has(point.locationId))
}

export function countOnline(points: Point[]): number {
  return points.filter((point) => point.connection === 'online').length
}

export function describePoint(
  pointId: string,
  { points, locations, units }: { points: Point[]; locations: Location[]; units: Unit[] },
): { name: string; place: string; address?: string; locationId?: string; locationName?: string } {
  const point = points.find(({ id }) => id === pointId)
  const location = locations.find(({ id }) => id === point?.locationId)
  const unit = units.find(({ id }) => id === location?.unitId)
  return {
    name: point?.name ?? '',
    place: [location?.name, unit?.name].filter(Boolean).join(' · '),
    address: location?.address,
    locationId: location?.id,
    locationName: location?.name,
  }
}

export function groupByLocation<Item extends { locationId?: string }>(items: Item[]): Item[][] {
  const ids = [...new Set(items.map(({ locationId }) => locationId))]
  return ids.map((id) => items.filter(({ locationId }) => locationId === id))
}

const nameOrder = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

function sortByName<Item extends { name: string }>(items: Item[]): Item[] {
  return items.toSorted((a, b) => nameOrder.compare(a.name, b.name))
}

function plainText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

function findPoints(location: Location, points: Point[], { query = '', only }: PointsFilter): LocationWithPoints | null {
  const wanted = plainText(query)
  const matches = (name: string) => plainText(name).includes(wanted)
  const found = sortByName(pointsInLocations(points, [location])).filter(
    (point) => (matches(location.name) || matches(point.name)) && (!only || only(point)),
  )
  const keepsEmpty = !only && matches(location.name)
  return found.length > 0 || keepsEmpty ? { ...location, points: found } : null
}

export function groupByUnit(
  { units, locations, points }: Pick<PointsData, 'units' | 'locations' | 'points'>,
  filter: PointsFilter = {},
): UnitGroup[] {
  const { unitId = null, query = '', only } = filter
  const filtering = plainText(query) !== '' || only !== undefined
  const tree = unitTree(sortByName(units))
  const chosen = unitId === null ? null : new Set([unitId, ...unitTree(units, unitId).map(({ id }) => id)])
  const locationsOf = (id: string | null) =>
    sortByName(locations.filter((location) => location.unitId === id))
      .map((location) => findPoints(location, points, filter))
      .filter((location) => location !== null)

  const groups: UnitGroup[] = tree
    .filter(({ id }) => !chosen || chosen.has(id))
    .map((unit) => ({
      unit,
      parentName: units.find(({ id }) => id === unit.parentId)?.name,
      locations: locationsOf(unit.id),
    }))
    .filter(
      (group) => group.locations.length > 0 || (!filtering && !units.some(({ parentId }) => parentId === group.unit.id)),
    )

  const withoutUnit = chosen ? [] : locationsOf(null)
  return withoutUnit.length > 0 ? [...groups, { unit: null, locations: withoutUnit }] : groups
}

export function loadPoints(): Promise<PointsData> {
  return pointsRepository.loadPoints()
}

function isSameName(one: string, other: string): boolean {
  return one.trim().toLowerCase() === other.trim().toLowerCase()
}

export function isNameTaken(name: string, others: { name: string }[]): boolean {
  return others.some((other) => isSameName(name, other.name))
}

export function cameraNameFor(typedName: string, suggestions: CameraSuggestion[]): string {
  const typed = plainText(typedName)
  const suggestion = suggestions.find(({ label, name }) => plainText(label) === typed || plainText(name) === typed)
  return suggestion?.name ?? typedName.trim()
}

export function hideCredential(code: string): string {
  return `${code.slice(0, CREDENTIAL_PREFIX.length)}${'•'.repeat(8)}${code.slice(-4)}`
}

const credentialId = ({ code }: Credential) =>
  code.slice(CREDENTIAL_PREFIX.length, CREDENTIAL_PREFIX.length + CREDENTIAL_ID_LENGTH).toLowerCase()

export function hasConnectedWith(credential: Credential, { connection, usedCredentialIds }: Partial<Point>): boolean {
  return isConnected(connection) && !!usedCredentialIds?.includes(credentialId(credential))
}

const errorCode = (error: unknown) => (error as { code?: string } | null)?.code ?? ''

const addFailures: Record<string, AddPointsFailure> = {
  '23505': 'name-taken',
  PT403: 'demo-limit',
  PT404: 'refused',
  '42501': 'refused',
}

const credentialFailures: Record<string, CredentialFailure> = {
  PT409: 'open-alert',
  PT404: 'refused',
  '42501': 'refused',
}

export function hasAddress(type: LocationType): boolean {
  return type === 'fixed_site'
}

export async function addPoints(
  place: NewLocation | Pick<Location, 'id'>,
  pointNames: string[],
): Promise<NewPoint[] | AddPointsFailure> {
  try {
    return await ('id' in place
      ? pointsRepository.addPoints(place.id, pointNames)
      : pointsRepository.addLocation(hasAddress(place.type) ? place : { ...place, address: '' }, pointNames))
  } catch (error) {
    return addFailures[errorCode(error)] ?? 'unavailable'
  }
}

export async function createCredentials(pin: string, pointIds: string[]): Promise<Credential[] | CredentialFailure> {
  try {
    const answer = await pointsRepository.createCredentials(pin, pointIds)
    return typeof answer === 'string' ? `${answer}-pin` : answer
  } catch (error) {
    return credentialFailures[errorCode(error)] ?? 'unavailable'
  }
}

export type LivePoints = ReadonlyMap<string, Pick<Point, 'connection'> & Partial<Pick<Point, 'lastSeenAt' | 'usedCredentialIds'>>>

export function withConnection(points: Point[], live: LivePoints): Point[] {
  return points.map((point) => ({ ...point, ...live.get(point.id) }))
}

export function withUnknownConnection(points: Point[]): Point[] {
  return points.map((point) => ({ ...point, connection: 'unknown' }))
}

export function isConnected(connection?: PointConnection): boolean {
  return connection === 'online' || connection === 'paused'
}

function changeConnection(
  live: LivePoints,
  pointId: string,
  connection: PointConnection,
  usedCredentialIds: string[] = [],
): LivePoints {
  const before = live.get(pointId)
  if (!before && connection === 'offline') return live
  if (before?.connection === connection && before.usedCredentialIds?.join() === usedCredentialIds.join()) return live
  const lastSeen = isConnected(connection)
    ? { lastSeenAt: null }
    : isConnected(before?.connection)
      ? { lastSeenAt: currentTime() }
      : undefined
  return new Map(live).set(pointId, { ...before, ...lastSeen, connection, usedCredentialIds })
}

export function watchPoints(pointIds: string[], onChange: (live: LivePoints) => void): () => void {
  let live: LivePoints = new Map()
  let watching = true
  const lost = new Map<string, ReturnType<typeof setTimeout>>()

  const show = (id: string, connection: PointConnection, usedCredentialIds?: string[]) => {
    const changed = changeConnection(live, id, connection, usedCredentialIds)
    if (changed === live) return
    live = changed
    onChange(live)
  }
  const stops = pointIds.map((id) =>
    pointsRepository.watchConnection(id, (connection, usedCredentialIds) => {
      if (!watching) return
      if (connection === 'unknown') {
        if (!lost.has(id)) lost.set(id, setTimeout(() => show(id, 'unknown'), UNKNOWN_AFTER_MS))
        return
      }
      clearTimeout(lost.get(id))
      lost.delete(id)
      show(id, connection, usedCredentialIds)
    }),
  )
  return () => {
    watching = false
    lost.forEach((timer) => clearTimeout(timer))
    stops.forEach((stop) => stop())
  }
}
