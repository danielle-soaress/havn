import type { ReactNode } from 'react'

function SignUpChoice({ href, emoji, children }: { href: string; emoji: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="focus-ring flex items-center gap-2 rounded-control bg-card p-3 text-sm leading-snug font-semibold hover:bg-muted"
    >
      <span aria-hidden className="text-base leading-none">
        {emoji}
      </span>
      {children}
    </a>
  )
}

export default SignUpChoice
