import { useTranslation } from 'react-i18next'
import type { Membership } from '@/domain/memberships/memberships.ts'
import TextLink from '@/shared/components/TextLink.tsx'

function OperatorRow({
  membership,
  isYou,
  onRemove,
}: {
  membership: Membership
  isYou: boolean
  onRemove?: () => void
}) {
  const { t } = useTranslation()
  const { name, email, role, awaitingFirstAccess } = membership

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-sm text-muted-foreground lg:min-h-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)_minmax(0,0.9fr)_minmax(0,0.7fr)_4rem] lg:py-3">
      <span className="font-semibold text-foreground lg:truncate">{name}</span>
      <span className="col-span-full truncate lg:col-span-1">{email}</span>
      <span>{t(`monitoringCenter.settings.operators.roles.${role}`)}</span>
      <span>{t(`monitoringCenter.settings.operators.${awaitingFirstAccess ? 'awaitingFirstAccess' : 'active'}`)}</span>
      <span className="col-start-2 row-start-1 text-right lg:col-start-auto lg:row-start-auto">
        {isYou && t('monitoringCenter.settings.operators.you')}
        {onRemove && (
          <TextLink
            tone="strong"
            underline
            aria-label={t('monitoringCenter.settings.operators.remove.actionFor', { name })}
            onClick={onRemove}
          >
            {t('monitoringCenter.settings.operators.remove.action')}
          </TextLink>
        )}
      </span>
    </li>
  )
}

export default OperatorRow
