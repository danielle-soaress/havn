import { AlertDialog } from '@base-ui/react/alert-dialog'
import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/shared/components/ui/button.tsx'
import { cn } from '@/shared/lib/utils.ts'

const tones = {
  emergency: { icon: 'bg-destructive text-brand-ground', title: 'text-3xl sm:text-[2.5rem]' },
  success: { icon: 'bg-success text-brand-ground', title: 'text-2xl sm:text-[2rem]' },
  neutral: { icon: 'bg-muted text-foreground', title: 'text-2xl sm:text-[2rem]' },
}

function NoticeDialog({
  tone,
  icon: Glyph,
  title,
  action,
  onAction,
  children,
}: {
  tone: keyof typeof tones
  icon: Icon
  title: string
  action: string
  onAction: () => void
  children: ReactNode
}) {
  return (
    <AlertDialog.Root open>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-brand-ground/55 backdrop-blur-md" />
        {tone === 'emergency' && <div aria-hidden className="alert-pulse pointer-events-none fixed inset-0 z-50" />}
        <AlertDialog.Viewport className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4">
          <AlertDialog.Popup className="flex w-full max-w-130 animate-in flex-col items-center rounded-[1.75rem] bg-card px-5 pt-9 pb-5 text-center font-app text-foreground shadow-[0_32px_96px] shadow-brand-ground/60 duration-350 outline-none fade-in zoom-in-97 slide-in-from-bottom-4 motion-reduce:animate-none sm:px-8 sm:pt-11 sm:pb-8">
            <span aria-hidden className={cn('grid size-22 place-items-center rounded-full', tones[tone].icon)}>
              <Glyph className="size-10" />
            </span>
            <AlertDialog.Title
              className={cn('mt-7 leading-tight font-bold tracking-[-0.02em] text-balance', tones[tone].title)}
            >
              {title}
            </AlertDialog.Title>
            <AlertDialog.Description render={<div />} className="w-full">
              {children}
            </AlertDialog.Description>
            <Button onClick={onAction} className="mt-6 h-13 w-full rounded-full text-base font-semibold">
              {action}
            </Button>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

export default NoticeDialog
