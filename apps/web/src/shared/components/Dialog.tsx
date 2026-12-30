import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import DialogFrame from './DialogFrame.tsx'
import IconButton from './IconButton.tsx'
import { cn } from '@/shared/lib/utils.ts'

function Dialog({
  title,
  description,
  progress,
  wide,
  layer,
  onClose,
  closesOutside,
  children,
}: Pick<ComponentProps<typeof DialogFrame>, 'layer' | 'onClose' | 'closesOutside'> & {
  title: string
  description?: ReactNode
  progress?: ReactNode
  wide?: boolean
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <DialogFrame layer={layer} onClose={onClose} closesOutside={closesOutside} className={cn('gap-6', wide && 'max-w-160')}>
      <div>
        {progress && <div className="mb-4">{progress}</div>}
        <BaseDialog.Title className="text-2xl leading-tight font-bold tracking-[-0.01em]">{title}</BaseDialog.Title>
        {description && (
          <BaseDialog.Description className="mt-2 text-base leading-[1.45] text-pretty text-muted-foreground">
            {description}
          </BaseDialog.Description>
        )}
      </div>
      {children}
      {onClose && (
        <IconButton
          icon={XIcon}
          label={t('common.close')}
          size="lg"
          onClick={onClose}
          className="absolute top-0 left-[calc(100%+1rem)] hidden md:grid"
        />
      )}
    </DialogFrame>
  )
}

export function DialogActions({ back, children }: { back?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {back && <div className="mr-auto -ml-4">{back}</div>}
      {children}
    </div>
  )
}

export default Dialog
