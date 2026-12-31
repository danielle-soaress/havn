import { loadSignedInUser, mustCreatePassword } from '@/domain/accounts/accounts-service.ts'
import type { SignedInUser } from '@/domain/accounts/accounts.ts'
import { hasOpenAlerts, loadAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert } from '@/domain/alerts/alerts.ts'
import { needsPin } from '@/domain/pin/pin-service.ts'
import { isPointInUnits, loadPoints } from '@/domain/points/points-service.ts'
import type { PointsData } from '@/domain/points/points.ts'
import { loadSettings } from '@/domain/settings/settings-service.ts'
import type { AlertLimits } from '@/domain/settings/settings.ts'
import { links } from '@/shared/lib/links.ts'

export interface Center {
  user: SignedInUser
  pointsData: PointsData
  alerts: Alert[]
  limits: AlertLimits
  mustCreatePin: boolean
  mustCreatePassword: boolean
}

export function goToSignIn() {
  window.location.replace(links.signIn)
}

function askToSignIn() {
  window.location.replace(links.signInRequired)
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
      .map((alert) => ({
        ...alert,
        fromOtherUnit: !isPointInUnits(alert.pointId, user.unitIds, pointsData),
      })),
  }
}

export async function loadCenter(): Promise<Center | null> {
  try {
    const user = await loadSignedInUser()
    if (!user) {
      askToSignIn()
      return await new Promise<never>(() => {})
    }
    const [pointsData, alerts, settings, mustCreatePin, hasTemporaryPassword] = await Promise.all([
      loadPoints(),
      loadAlerts(),
      loadSettings(),
      needsPin(user).catch(() => false),
      mustCreatePassword().catch(() => false),
    ])
    return {
      user,
      limits: settings.alerts.limits,
      mustCreatePin,
      mustCreatePassword: hasTemporaryPassword,
      ...(await placeAlerts(alerts, user, pointsData)),
    }
  } catch {
    return null
  }
}
