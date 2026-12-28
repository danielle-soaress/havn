import { useId, type ReactNode } from 'react'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'

function SettingsCard({
  title,
  titleBeside,
  children,
}: {
  title: string
  titleBeside?: boolean
  children: ReactNode
}) {
  const titleId = useId()
  return (
    <Card
      as="section"
      aria-labelledby={titleId}
      className={cn(
        'grid shrink-0 gap-5',
        titleBeside && 'xl:grid-cols-[13.75rem_minmax(0,1fr)] xl:gap-8',
      )}
    >
      <h2 id={titleId} className="text-lg leading-[1.3] font-bold">
        {title}
      </h2>
      {children}
    </Card>
  )
}

export default SettingsCard
