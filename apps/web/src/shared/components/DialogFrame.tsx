import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog } from '@base-ui/react/dialog'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils.ts'

const layers = {
  page: { level: 'z-30', backdrop: 'bg-background/75 backdrop-blur-sm' },
  warning: { level: 'z-40', backdrop: 'bg-background/75 backdrop-blur-sm' },
  alert: { level: 'z-50', backdrop: 'bg-brand-ground/55 backdrop-blur-md' },
}

function DialogFrame({
  layer = 'page',
  behind,
  onClose,
  closesOutside = true,
  className,
  children,
}: {
  layer?: keyof typeof layers
  behind?: ReactNode
  onClose?: () => void
  closesOutside?: boolean
  className?: string
  children: ReactNode
}) {
  const { level, backdrop } = layers[layer]
  const frame = (
    <Dialog.Portal>
      <Dialog.Backdrop className={cn('fixed inset-0', level, backdrop)} />
      {behind && <div className={cn('pointer-events-none fixed inset-0', level)}>{behind}</div>}
      <Dialog.Viewport className={cn('fixed inset-0 grid place-items-center overflow-y-auto p-4', level)}>
        <Dialog.Popup
          className={cn(
            'relative flex w-full max-w-120 flex-col rounded-card bg-card p-6 font-app text-foreground shadow-dialog outline-none sm:p-8',
            className,
          )}
        >
          {children}
        </Dialog.Popup>
      </Dialog.Viewport>
    </Dialog.Portal>
  )

  if (!onClose) return <AlertDialog.Root open>{frame}</AlertDialog.Root>
  return (
    <Dialog.Root open disablePointerDismissal={!closesOutside} onOpenChange={(open) => !open && onClose()}>
      {frame}
    </Dialog.Root>
  )
}

export default DialogFrame
