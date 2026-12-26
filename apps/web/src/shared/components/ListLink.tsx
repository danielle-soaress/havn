import { CaretRightIcon } from '@phosphor-icons/react'

function ListLink({ href, label, count }: { href: string; label: string; count?: number }) {
  return (
    <a
      href={href}
      className="flex h-12 shrink-0 items-center gap-2 rounded-[0.875rem] pr-3 pl-4 text-sm font-semibold text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      {label}
      {count !== undefined && <span className="opacity-70">{count}</span>}
      <CaretRightIcon aria-hidden className="ml-auto size-4" />
    </a>
  )
}

export default ListLink
