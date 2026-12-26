import { AlertDialog } from '@base-ui/react/alert-dialog'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button.tsx'

function EnableWarningsDialog({ onEnable }: { onEnable: () => void }) {
  const { t } = useTranslation()
  return (
    <AlertDialog.Root open>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-background/75 backdrop-blur-sm" />
        <AlertDialog.Viewport className="fixed inset-0 z-40 grid place-items-center overflow-y-auto p-4">
          <AlertDialog.Popup className="flex w-full max-w-120 flex-col rounded-[1.75rem] border border-border bg-card p-6 font-app text-foreground shadow-[0_32px_96px] shadow-background/60 outline-none sm:p-8">
            <AlertDialog.Title className="text-2xl leading-tight font-bold tracking-[-0.01em]">
              {t('monitoringCenter.enableWarnings.title')}
            </AlertDialog.Title>
            <AlertDialog.Description className="mt-3 text-sm leading-normal text-muted-foreground">
              {t('monitoringCenter.enableWarnings.text')}
            </AlertDialog.Description>
            <Button
              onClick={onEnable}
              className="mt-6 h-13 self-end rounded-full bg-foreground px-6 text-base font-semibold text-brand-ground hover:bg-foreground/85 max-sm:w-full"
            >
              {t('monitoringCenter.enableWarnings.title')}
            </Button>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

export default EnableWarningsDialog
