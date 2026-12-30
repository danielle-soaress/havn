import type { Icon } from '@phosphor-icons/react'
import IconCircle from './IconCircle.tsx'

function ActionCard({
  icon,
  title,
  text,
  onClick,
}: {
  icon: Icon
  title: string
  text: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="focus-ring flex size-full cursor-pointer items-center gap-4 rounded-card bg-muted p-5 text-left transition-colors hover:bg-muted-hover md:min-h-70 md:flex-col md:items-start md:justify-between md:p-7"
    >
      <IconCircle icon={icon} tone="brand" size="2xl" className="max-md:size-14 max-md:[&>svg]:size-7" />
      <span className="md:min-h-24">
        <span className="block text-lg leading-tight font-bold md:text-2xl">{title}</span>
        <span className="mt-1.5 block text-sm leading-normal text-muted-foreground md:text-base">{text}</span>
      </span>
    </button>
  )
}

export default ActionCard
