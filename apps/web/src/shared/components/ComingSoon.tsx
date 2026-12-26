import { cn } from '@/shared/lib/utils.ts'

function ComingSoon({ children, className }: { children?: string; className?: string }) {
  return (
    <p
      className={cn(
        'flex w-full items-center justify-center rounded-lg bg-foreground/6 p-4 text-center text-xs leading-snug text-muted-foreground',
        className,
      )}
    >
      {children ? `Em breve: ${children}` : 'Em breve'}
    </p>
  )
}

export default ComingSoon
