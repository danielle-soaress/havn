import { loadSignedInUser } from '@/domain/accounts/accounts-service.ts'
import type { SignedInUser } from '@/domain/accounts/accounts.ts'
import { loadAlerts } from '@/domain/alerts/alerts-service.ts'
import type { Alert, AlertsData } from '@/domain/alerts/alerts.ts'
import { loadPoints } from '@/domain/points/points-service.ts'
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

export async function loadCenter(): Promise<Center | null> {
  try {
    const user = await loadSignedInUser()
    if (!user) {
      goToSignIn()
      return await new Promise<never>(() => {})
    }
    const [pointsData, { alerts, arriving, details }] = await Promise.all([
      loadPoints(),
      loadAlerts(import.meta.env.VITE_APP_ENV === 'prod' ? undefined : sampleOptions(window.location.search)),
    ])
    const inSight = ({ pointId }: Alert) => pointsData.points.some(({ id }) => id === pointId)
    return {
      user,
      pointsData,
      alertsData: {
        alerts: alerts.filter(inSight),
        arriving: arriving && inSight(arriving) ? arriving : undefined,
        details,
      },
    }
  } catch {
    return null
  }
}
