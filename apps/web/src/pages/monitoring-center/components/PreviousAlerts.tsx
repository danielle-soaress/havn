import { Collapsible } from '@base-ui/react/collapsible'
import { CaretDownIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import type { PreviousAlert } from '@/domain/alerts/alerts.ts'
import { formatDay } from '@/shared/lib/time.ts'
import EventList from './EventList.tsx'

function PreviousAlerts({ alerts }: { alerts: PreviousAlert[] }) {
  const { t } = useTranslation()
  if (alerts.length === 0) return null

  return (
    <Collapsible.Root>
      <h2>
        <Collapsible.Trigger className="group -mx-2 flex min-h-9 w-[calc(100%+1rem)] cursor-pointer items-center gap-2 rounded-xl px-2 text-base leading-5 font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('monitoringCenter.alert.previous')}
          <span className="text-muted-foreground">{alerts.length}</span>
          <CaretDownIcon
            aria-hidden
            className="ml-auto size-4 text-muted-foreground transition-transform group-aria-expanded:rotate-180 motion-reduce:transition-none"
          />
        </Collapsible.Trigger>
      </h2>
      <Collapsible.Panel className="pt-2">
        <EventList
          items={alerts.map(({ id, at, outcome }) => ({
            id,
            at,
            time: formatDay(at),
            text: t(`monitoringCenter.alert.${outcome}`),
          }))}
        />
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}

export default PreviousAlerts
