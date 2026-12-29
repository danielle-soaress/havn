import { loadSignedInUser } from '@/domain/accounts/accounts-service.ts'
import type { SignedInUser } from '@/domain/accounts/accounts.ts'
import { hasOpenAlerts, loadAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertsData } from '@/domain/alerts/alerts.ts'
import { isPointInUnits, loadPoints } from '@/domain/points/points-service.ts'
import type { PointsData } from '@/domain/points/points.ts'
import { links } from '@/shared/lib/links.ts'
import { sampleOptions } from '../config.ts'

export interface Center {
  user: SignedInUser
  pointsData: PointsData
  alertsData: AlertsData
}

export function goToSignIn() {
  window.location.replace(links.signIn)
}

export async function placeAlerts(
  alerts: Alert[],
  user: SignedInUser,
  known: PointsData,
): Promise<{ alerts: Alert[]; pointsData: PointsData }> {
  const isPlaced = ({ points }: PointsData, alert: Alert) => points.some(({ id }) => id === alert.pointId)
  const allPlaced = alerts.every((alert) => isPlaced(known, alert) || !hasOpenAlerts([alert]))
  const pointsData = allPlaced ? known : await loadPoints().catch(() => known)
  return {
    pointsData,
    alerts: alerts
      .filter((alert) => isPlaced(pointsData, alert) || hasOpenAlerts([alert]))
      .map((alert) => ({ ...alert, fromOtherUnit: !isPointInUnits(alert.pointId, user.unitIds, pointsData) })),
  }
}

export async function loadCenter(): Promise<Center | null> {
  try {
    const user = await loadSignedInUser()
    if (!user) {
      goToSignIn()
      return await new Promise<never>(() => {})
    }
    const [pointsData, alertsData] = await Promise.all([
      loadPoints(),
      loadAlerts(import.meta.env.VITE_APP_ENV === 'prod' ? undefined : sampleOptions(window.location.search)),
    ])
    if (alertsData.simulated) {
      const { alerts, arriving } = alertsData
      const inSight = ({ pointId }: Alert) => pointsData.points.some(({ id }) => id === pointId)
      return {
        user,
        pointsData,
        alertsData: { ...alertsData, alerts: alerts.filter(inSight), arriving: arriving && inSight(arriving) ? arriving : undefined },
      }
    }
    const placed = await placeAlerts(alertsData.alerts, user, pointsData)
    return { user, pointsData: placed.pointsData, alertsData: { ...alertsData, alerts: placed.alerts } }
  } catch {
    return null
  }
}
