import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { canRemove, inNameOrder, removeOperator } from '@/domain/memberships/memberships-service.ts'
import type { Membership, OperatorAccess } from '@/domain/memberships/memberships.ts'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import Panel from '@/shared/components/Panel.tsx'
import AddOperatorDialog from './AddOperatorDialog.tsx'
import OperatorAccessDialog from './OperatorAccessDialog.tsx'
import OperatorRow from './OperatorRow.tsx'
import RemoveOperatorDialog from './RemoveOperatorDialog.tsx'

function OperatorsPanel({ initial, userId, hidden }: { initial: Membership[]; userId: string; hidden: boolean }) {
  const { t } = useTranslation()
  const [memberships, setMemberships] = useState(initial)
  const [adding, setAdding] = useState(false)
  const [access, setAccess] = useState<OperatorAccess | null>(null)
  const [removing, setRemoving] = useState<Membership | null>(null)

  const showAccess = (added: OperatorAccess) => {
    setMemberships((current) => inNameOrder([...current, added.operator]))
    setAdding(false)
    setAccess(added)
  }

  const remove = async (operator: Membership) => {
    const removed = await removeOperator(operator.userId)
    if (removed) {
      setMemberships((current) => current.filter((membership) => membership.userId !== operator.userId))
      setRemoving(null)
    }
    return removed
  }

  if (hidden) return null

  return (
    <>
      <Panel
        title={t('monitoringCenter.settings.operators.title')}
        action={
          <Button size="sm" onClick={() => setAdding(true)}>
            {t('monitoringCenter.settings.operators.add.action')}
          </Button>
        }
      >
        <Card as="ul" level="tile" flush className="no-scrollbar min-h-0 xl:overflow-y-auto">
          {memberships.map((membership) => (
            <OperatorRow
              key={membership.userId}
              membership={membership}
              isYou={membership.userId === userId}
              onRemove={canRemove(membership) ? () => setRemoving(membership) : undefined}
            />
          ))}
        </Card>
      </Panel>
      {adding && <AddOperatorDialog onAdded={showAccess} onClose={() => setAdding(false)} />}
      {access && <OperatorAccessDialog access={access} onClose={() => setAccess(null)} />}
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
