import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { addOperator } from '@/domain/memberships/memberships-service.ts'
import type { AddOperatorFailure, OperatorAccess } from '@/domain/memberships/memberships.ts'
import { rules } from '@/domain/rules.ts'
import Button from '@/shared/components/Button.tsx'
import Dialog, { DialogActions } from '@/shared/components/Dialog.tsx'
import { TextField } from '@/shared/components/Field.tsx'

function AddOperatorDialog({ onAdded, onClose }: { onAdded: (access: OperatorAccess) => void; onClose: () => void }) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [failure, setFailure] = useState<AddOperatorFailure | null>(null)
  const [adding, setAdding] = useState(false)
  const failureText = failure ? t(`monitoringCenter.settings.operators.add.failures.${failure}`) : undefined
  const isEmailFailure = failure === 'email-taken' || failure === 'invalid-email'

  async function submit(event: FormEvent) {
    event.preventDefault()
    setAdding(true)
    setFailure(null)
    const result = await addOperator({ name, email })
    if (typeof result !== 'string') return onAdded(result)
    setFailure(result)
    setAdding(false)
  }

  return (
    <Dialog
      title={t('monitoringCenter.settings.operators.add.action')}
      description={t('monitoringCenter.settings.operators.add.text')}
      onClose={() => !adding && onClose()}
    >
      <form onSubmit={submit} className="flex flex-col">
        <div className="min-h-24">
          <TextField
            label={t('access.fields.name')}
            autoComplete="off"
            required
            pattern=".*\S.*"
            maxLength={rules.signUp.maxNameLength}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="min-h-28">
          <TextField
            label={t('access.fields.email')}
            type="email"
            autoComplete="off"
            required
            error={isEmailFailure ? failureText : undefined}
            value={email}
            onChange={(event) => {
              setEmail(event.target.value)
              setFailure(null)
            }}
          />
        </div>
        <p role="alert" className="min-h-10 text-sm text-destructive">
          {!isEmailFailure && failureText}
        </p>
        <DialogActions>
          <Button variant="ghost" size="sm" disabled={adding} onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" size="sm" disabled={adding}>
            {t(`monitoringCenter.settings.operators.add.${adding ? 'submitting' : 'submit'}`)}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}

export default AddOperatorDialog
