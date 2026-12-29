import type { Icon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import IconCircle from '@/shared/components/IconCircle.tsx'

function SignUpChoice({
  href,
  icon,
  question,
  children,
}: {
  href: string
  icon: Icon
  question?: string
  children: ReactNode
}) {
  return (
    <a
      href={href}
      className="focus-ring flex items-center gap-2 rounded-control bg-card p-2 text-sm leading-snug font-semibold hover:bg-muted"
    >
      <IconCircle icon={icon} tone="brand" className="size-8 [&>svg]:size-4" />
      <span>
        {question && <span className="block text-xs font-medium text-muted-foreground">{question}</span>}
        {children}
      </span>
    </a>
  )
}

export default SignUpChoice
