import { ShieldCheckIcon } from '@phosphor-icons/react'
import { cn } from '@/shared/lib/utils.ts'

function SecurityCheck({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'flex h-14 items-center gap-3 rounded-lg bg-foreground/6 px-4 text-xs text-muted-foreground',
        className,
      )}
    >
      <ShieldCheckIcon aria-hidden className="size-5 shrink-0" />
      Verificação de segurança em breve
    </p>
  )
}

export default SecurityCheck
