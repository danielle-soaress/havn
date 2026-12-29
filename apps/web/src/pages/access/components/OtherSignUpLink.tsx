import type { ReactNode } from 'react'

function OtherSignUpLink({ href, question, children }: { href: string; question: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="focus-ring -ml-3 rounded-control px-3 py-2 text-sm leading-snug font-semibold transition-colors hover:bg-card"
    >
      <span className="block text-xs font-medium text-muted-foreground">{question}</span>
      {children}
    </a>
  )
}

export default OtherSignUpLink
