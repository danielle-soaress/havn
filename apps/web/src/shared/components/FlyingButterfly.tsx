import symbol from '@/shared/brand/havn-symbol-filled.svg'
import { cn } from '@/shared/lib/utils.ts'
import './FlyingButterfly.css'

const pieces = ['butterfly-left-wing', 'butterfly-right-wing', 'butterfly-body']

const sparkles = [
  '-left-2 bottom-2 size-2.5',
  '-right-3 bottom-6 size-2 [animation-delay:-1.1s]',
  'left-8 -bottom-4 size-1.5 [animation-delay:-2.2s]',
  'right-9 -bottom-5 size-2 [animation-delay:-3s]',
]

function FlyingButterfly({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn('butterfly-wander flex w-44 flex-col items-center gap-8', className)}>
      <div className="relative aspect-110/74 w-full">
        {sparkles.map((sparkle) => (
          <span key={sparkle} className={cn('butterfly-sparkle absolute rounded-full bg-brand-light', sparkle)} />
        ))}
        <div className="butterfly-flight flying-butterfly relative size-full">
          {pieces.map((piece) => (
            <img key={piece} src={symbol} alt="" className={cn('absolute inset-0 size-full', piece)} />
          ))}
        </div>
      </div>
      <div className="butterfly-shadow h-3 w-3/5 rounded-full bg-brand/50 blur-md" />
    </div>
  )
}

export default FlyingButterfly
