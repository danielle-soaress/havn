import { Dialog } from '@base-ui/react/dialog'
import { XIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

function Modal({
  title,
  description,
  onClose,
  children,
}: {
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
}) {
  const { t } = useTranslation()
  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-background/75 backdrop-blur-sm" />
        <Dialog.Viewport className="fixed inset-0 z-30 grid place-items-center overflow-y-auto p-4">
          <Dialog.Popup className="relative flex w-full max-w-120 flex-col gap-6 rounded-[1.75rem] bg-card p-6 font-app text-foreground shadow-[0_32px_96px] shadow-background/60 outline-none sm:p-8">
            <div>
              <Dialog.Title className="text-2xl leading-tight font-bold tracking-[-0.01em]">{title}</Dialog.Title>
              {description && (
                <Dialog.Description className="mt-2 text-base leading-[1.45] text-pretty text-muted-foreground">
                  {description}
                </Dialog.Description>
              )}
            </div>
            {children}
            <Dialog.Close
              aria-label={t('common.close')}
              className="absolute top-0 left-[calc(100%+1rem)] hidden size-12 cursor-pointer place-items-center rounded-full bg-muted outline-none hover:bg-[color-mix(in_oklch,var(--muted),var(--foreground)_12%)] focus-visible:ring-2 focus-visible:ring-ring md:grid"
            >
              <XIcon aria-hidden className="size-5" />
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export default Modal
