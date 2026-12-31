import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { checkCredential } from '@/domain/device/device-service.ts'
import type { CredentialFailure, CredentialPoint } from '@/domain/device/device.ts'
import { rules } from '@/domain/rules.ts'
import Button from '@/shared/components/Button.tsx'
import { TextField } from '@/shared/components/Field.tsx'
import SetupStep from './SetupStep.tsx'

function CredentialStep({
  disconnected,
  failure: initialFailure,
  onChecked,
}: {
  disconnected: boolean
  failure: CredentialFailure | null
  onChecked: (point: CredentialPoint) => void
}) {
  const { t } = useTranslation()
  const [credential, setCredential] = useState('')
  const [checking, setChecking] = useState(false)
  const [failure, setFailure] = useState(initialFailure)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setChecking(true)
    setFailure(null)
    const result = await checkCredential(credential)
    if (typeof result !== 'string') return onChecked(result)
    setFailure(result)
    setChecking(false)
  }

  return (
    <SetupStep
      step={1}
      title={t('node.connect.title')}
      text={t(disconnected ? 'node.connect.disconnected' : 'node.connect.text')}
    >
      <form onSubmit={submit} className="flex flex-col gap-7">
        <div className="min-h-26 sm:min-h-22">
          <TextField
            label={t('node.connect.credential')}
            hint={t('node.connect.hint', { hours: rules.credential.validHours })}
            error={failure ? t(`node.connect.failures.${failure}`, { hours: rules.credential.validHours }) : undefined}
            placeholder={t('node.connect.placeholder')}
            type="password"
            autoComplete="one-time-code"
            autoFocus
            required
            value={credential}
            onChange={(event) => setCredential(event.target.value)}
          />
        </div>
        <Button type="submit" size="sm" disabled={checking} className="self-end">
          {t(checking ? 'node.connect.checking' : 'node.connect.continue')}
        </Button>
      </form>
    </SetupStep>
  )
}

export default CredentialStep
