import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import DialogFrame from './DialogFrame.tsx'
import IconButton from './IconButton.tsx'

function Dialog({
  title,
  description,
  layer,
  onClose,
  children,
}: Pick<ComponentProps<typeof DialogFrame>, 'layer' | 'onClose'> & {
  title: string
  description?: string
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <DialogFrame layer={layer} onClose={onClose} className="gap-6">
      <div>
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

export function DialogActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap justify-end gap-2">{children}</div>
}

export default Dialog
