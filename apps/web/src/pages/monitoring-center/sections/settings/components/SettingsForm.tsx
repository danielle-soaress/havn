import { CheckCircleIcon } from '@phosphor-icons/react'
import type { FormEvent, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import ActionButton from '@/shared/components/ActionButton.tsx'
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
      <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-4 rounded-t-[1.75rem] xl:overflow-y-auto xl:mask-b-from-[calc(100%-2.5rem)] xl:pb-10">{children}</div>
      <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5">
        <p role="status" className="mr-auto text-sm text-muted-foreground">
          {status === 'saved' && (
            <span className="flex items-center gap-2">
              <CheckCircleIcon aria-hidden className="size-5" />
              {t('monitoringCenter.settings.saved')}
            </span>
          )}
        </p>
        <ActionButton type="button" variant="ghost" size="sm" onClick={onDiscard}>
          {t('monitoringCenter.settings.discard')}
        </ActionButton>
        <ActionButton type="submit" size="sm" disabled={status === 'saving'}>
          {t('monitoringCenter.settings.save')}
        </ActionButton>
      </div>
    </form>
  )
}

export default SettingsForm
