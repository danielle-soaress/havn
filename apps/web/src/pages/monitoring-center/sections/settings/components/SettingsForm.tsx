import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Button from '@/shared/components/Button.tsx'
import type { DraftStatus } from '../../../hooks/useSettingsDraft.ts'

function SettingsForm({
  hidden,
  status,
  noValidate,
  onSubmit,
  onDiscard,
  children,
}: {
  hidden: boolean
  status: DraftStatus
  noValidate?: boolean
  onSubmit: (form: HTMLFormElement) => void
  onDiscard: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(event.currentTarget)
  }

  return (
    <form hidden={hidden} noValidate={noValidate} onSubmit={submit} className="flex min-h-0 flex-1 flex-col gap-6 xl:gap-0">
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 rounded-t-card xl:overflow-y-auto xl:mask-b-from-[calc(100%-2.5rem)] xl:pb-10">{children}</div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5">
        <p role="status" className="min-h-10 basis-full text-sm text-muted-foreground md:min-h-0 md:flex-1 md:basis-0">
          {status === 'saved' && (
            <span className="flex items-center gap-2">
              <CheckCircleIcon aria-hidden className="size-icon shrink-0" />
              {t('monitoringCenter.settings.saved')}
            </span>
          )}
          {status === 'failed' && (
            <span className="flex items-center gap-2 text-destructive">
              <WarningCircleIcon aria-hidden className="size-icon shrink-0" />
              {t('monitoringCenter.settings.saveFailed')}
            </span>
          )}
        </p>
        <Button variant="ghost" size="sm" onClick={onDiscard}>
          {t('monitoringCenter.settings.discard')}
        </Button>
        <Button type="submit" size="sm" disabled={status === 'saving'}>
          {t('monitoringCenter.settings.save')}
        </Button>
      </div>
    </form>
  )
}

export default SettingsForm
