import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/utils.ts'
import Button from './Button.tsx'
import DialogFrame from './DialogFrame.tsx'
import IconCircle from './IconCircle.tsx'
import './NoticeDialog.css'

function NoticeDialog({
  tone,
  icon,
  title,
  action,
  onAction,
  onClose,
  children,
}: {
  tone: 'danger' | 'success' | 'neutral'
  icon: Icon
  title: string
  action: string
  onAction: () => void
  onClose?: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  const urgent = tone === 'danger'
  return (
    <DialogFrame
      layer="alert"
      behind={urgent && <div aria-hidden className="alert-pulse size-full" />}
      className="max-w-130 animate-in items-center px-5 pt-9 pb-5 text-center duration-350 fade-in zoom-in-97 slide-in-from-bottom-4 motion-reduce:animate-none sm:px-8 sm:pt-11 sm:pb-8"
    >
      <IconCircle icon={icon} tone={tone} size="2xl" />
      <BaseDialog.Title
        className={cn(
          'mt-7 leading-tight font-bold tracking-[-0.02em] text-balance',
          urgent ? 'text-3xl sm:text-[2.5rem]' : 'text-2xl sm:text-[2rem]',
        )}
      >
        {title}
      </BaseDialog.Title>
      <BaseDialog.Description render={<div />} className="w-full">
        {children}
      </BaseDialog.Description>
      <Button variant="brand" onClick={onAction} className="mt-6 w-full">
        {action}
      </Button>
      {onClose && (
        <Button variant="ghost" size="sm" onClick={onClose} className="mt-2 w-full">
          {t('common.close')}
        </Button>
      )}
    </DialogFrame>
  )
}

export default NoticeDialog
