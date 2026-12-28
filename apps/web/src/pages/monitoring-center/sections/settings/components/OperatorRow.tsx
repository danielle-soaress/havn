import { useTranslation } from 'react-i18next'
import type { Membership } from '@/domain/memberships/memberships.ts'

function OperatorRow({ membership, onRemove }: { membership: Membership; onRemove?: () => void }) {
  const { t } = useTranslation()
  const { name, email, role } = membership

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-sm text-muted-foreground lg:min-h-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)_minmax(0,0.9fr)_minmax(0,0.5fr)_4rem] lg:py-3">
      <span className="font-semibold text-foreground lg:truncate">{name}</span>
      <span className="col-span-full truncate lg:col-span-1">{email}</span>
      <span>{t(`monitoringCenter.settings.operators.roles.${role}.title`)}</span>
      <span>{t('monitoringCenter.settings.operators.active')}</span>
      <span className="col-start-2 row-start-1 text-right lg:col-start-auto lg:row-start-auto">
        {onRemove ? (
          <button
            type="button"
            aria-label={t('monitoringCenter.settings.operators.remove.actionFor', { name })}
            onClick={onRemove}
            className="cursor-pointer rounded-sm font-semibold text-foreground underline underline-offset-3 outline-none hover:text-brand-light focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t('monitoringCenter.settings.operators.remove.action')}
          </button>
        ) : (
          t('monitoringCenter.settings.operators.you')
        )}
      </span>
    </li>
  )
}

export default OperatorRow
