import type { PointStatus } from '@/domain/alerts/alerts.ts'

export const statusLabels: Record<PointStatus, string> = {
  online: 'Online',
  new: 'Novo alerta',
  acknowledged: 'Atendendo',
  offline: 'Offline',
}
