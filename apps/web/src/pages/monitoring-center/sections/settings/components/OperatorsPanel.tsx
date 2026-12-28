import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  addMembership,
  canRemove,
  isEmailTaken,
  removeMembership,
} from '@/domain/memberships/memberships-service.ts'
import type { Membership, NewMembership } from '@/domain/memberships/memberships.ts'
import ActionButton from '@/shared/components/ActionButton.tsx'
import Panel from '@/shared/components/Panel.tsx'
import AddOperatorDialog from './AddOperatorDialog.tsx'
import OperatorRow from './OperatorRow.tsx'
import RemoveOperatorDialog from './RemoveOperatorDialog.tsx'

function OperatorsPanel({ initial, userId, hidden }: { initial: Membership[]; userId: string; hidden: boolean }) {
  const { t } = useTranslation()
  const [memberships, setMemberships] = useState(initial)
  const [adding, setAdding] = useState(false)
  const [removing, setRemoving] = useState<Membership | null>(null)

  const add = async (membership: NewMembership) => {
    const added = await addMembership(membership)
    setMemberships((current) => [...current, added])
    setAdding(false)
  }

  const remove = async ({ id }: Membership) => {
    await removeMembership(id)
    setMemberships((current) => current.filter((membership) => membership.id !== id))
    setRemoving(null)
  }

  if (hidden) return null

  return (
    <>
      <Panel
        title={t('monitoringCenter.settings.operators.title')}
        action={
          <ActionButton type="button" size="sm" onClick={() => setAdding(true)}>
            {t('monitoringCenter.settings.operators.add.action')}
          </ActionButton>
        }
      >
        <ul className="no-scrollbar min-h-0 rounded-[1.25rem] bg-muted xl:overflow-y-auto">
          {memberships.map((membership) => (
            <OperatorRow
              key={membership.id}
              membership={membership}
              onRemove={canRemove(membership, userId) ? () => setRemoving(membership) : undefined}
            />
          ))}
        </ul>
      </Panel>
      {adding && (
        <AddOperatorDialog
          isEmailTaken={(email) => isEmailTaken(email, memberships)}
          onAdd={add}
          onClose={() => setAdding(false)}
        />
      )}
      {removing && (
        <RemoveOperatorDialog
          name={removing.name}
          onRemove={() => remove(removing)}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  )
}

export default OperatorsPanel
