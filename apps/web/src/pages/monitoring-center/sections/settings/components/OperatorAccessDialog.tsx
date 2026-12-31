import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { OperatorAccess } from '@/domain/memberships/memberships.ts'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import Dialog, { DialogActions } from '@/shared/components/Dialog.tsx'
import { links } from '@/shared/lib/links.ts'

function OperatorAccessDialog({
  access: { operator, temporaryPassword },
  onClose,
}: {
  access: OperatorAccess
  onClose: () => void
}) {
  const { t } = useTranslation()
  const [copy, setCopy] = useState<'copied' | 'copyFailed' | null>(null)
  const { name, email } = operator

  async function copyAccess() {
    try {
      await navigator.clipboard.writeText(
        t('monitoringCenter.settings.operators.access.message', {
          address: new URL(links.signIn, window.location.origin).href,
          email,
          password: temporaryPassword,
        }),
      )
      setCopy('copied')
    } catch {
      setCopy('copyFailed')
    }
  }

  return (
    <Dialog
      title={t('monitoringCenter.settings.operators.access.title', { name })}
      description={t('monitoringCenter.settings.operators.access.text')}
    >
      <Card as="dl" level="tile" className="flex flex-col gap-4 text-sm">
        <div>
          <dt className="text-muted-foreground">{t('access.fields.email')}</dt>
          <dd className="mt-1 text-base font-semibold break-all">{email}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">{t('monitoringCenter.settings.operators.access.password')}</dt>
          <dd className="mt-1 text-xl font-bold tracking-wide break-all select-all">{temporaryPassword}</dd>
        </div>
      </Card>
      <p role="status" className="min-h-10 text-sm text-muted-foreground">
        {t(`monitoringCenter.settings.operators.access.${copy === 'copyFailed' ? 'copyFailed' : 'onlyNow'}`)}
      </p>
      <DialogActions>
        <Button variant="ghost" size="sm" onClick={onClose}>
          {t('monitoringCenter.settings.operators.access.done')}
        </Button>
        <Button size="sm" onClick={() => void copyAccess()} className="min-w-32">
          {t(`monitoringCenter.settings.operators.access.${copy === 'copied' ? 'copied' : 'copy'}`)}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default OperatorAccessDialog
