import { useId, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { NewMembership, Role } from '@/domain/memberships/memberships.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import Modal from './Modal.tsx'
import OptionCard from './OptionCard.tsx'

const ROLES: Role[] = ['operator', 'admin']

function AddOperatorDialog({
  isEmailTaken,
  onAdd,
  onClose,
}: {
  isEmailTaken: (email: string) => boolean
  onAdd: (membership: NewMembership) => Promise<void>
  onClose: () => void
}) {
  const { t } = useTranslation()
  const roleName = useId()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role>('operator')
  const [refused, setRefused] = useState(false)
  const [sending, setSending] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isEmailTaken(email)) {
      setRefused(true)
      return
    }
    setSending(true)
    await onAdd({ name, email, role })
  }

  return (
    <Modal title={t('monitoringCenter.settings.operators.add.action')} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <TextField
          label={t('monitoringCenter.settings.operators.add.name')}
          autoComplete="off"
          required
          pattern=".*\S.*"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <TextField
          label={t('monitoringCenter.settings.operators.add.email')}
          type="email"
          autoComplete="off"
          required
          error={refused ? t('monitoringCenter.settings.operators.add.emailTaken') : undefined}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            setRefused(false)
          }}
        />
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">{t('monitoringCenter.settings.operators.add.role')}</legend>
          <div className="grid gap-2">
            {ROLES.map((option) => (
              <OptionCard
                key={option}
                name={roleName}
                title={t(`monitoringCenter.settings.operators.roles.${option}.title`)}
                text={t(`monitoringCenter.settings.operators.roles.${option}.text`)}
                checked={role === option}
                onSelect={() => setRole(option)}
              />
            ))}
          </div>
        </fieldset>
        <div className="mt-1 flex justify-end gap-2">
          <ActionButton type="button" variant="ghost" size="sm" onClick={onClose}>
            {t('common.cancel')}
          </ActionButton>
          <ActionButton type="submit" size="sm" disabled={sending}>
            {t('monitoringCenter.settings.operators.add.submit')}
          </ActionButton>
        </div>
      </form>
    </Modal>
  )
}

export default AddOperatorDialog
