import { cn } from '@/shared/lib/utils.ts'

const PIECES = /('[^']*'|"[^"]*"|\b(?:import|from|const|new|if)\b)/

function lookOf(piece: string) {
  if (/^['"]/.test(piece)) return 'text-success'
  if (PIECES.test(piece)) return 'text-brand'
}

function HighlightedCode({ children, className }: { children: string; className?: string }) {
  return (
    <code className={cn('block font-app', className)}>
      {children.split(PIECES).map((piece, index) => (
        <span key={index} className={lookOf(piece)}>
          {piece}
        </span>
      ))}
    </code>
  )
}

export default HighlightedCode
