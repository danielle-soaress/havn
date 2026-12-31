import { Fragment, type CSSProperties } from 'react'
import { useOnScreen } from '@/pages/landing/hooks/useOnScreen.ts'
import { cn } from '@/shared/lib/utils.ts'
import './SpokenTitle.css'

function SpokenTitle({ children, className }: { children: string; className?: string }) {
  const { ref, onScreen } = useOnScreen<HTMLHeadingElement>()

  return (
    <h2
      ref={ref}
      data-spoken={onScreen}
      className={cn('leading-[1.02] font-bold tracking-[-0.04em] text-balance', className)}
    >
      {children.split(' ').map((word, index) => (
        <Fragment key={index}>
          <span className="spoken-word" style={{ '--turn': index } as CSSProperties}>
            {word}
          </span>{' '}
        </Fragment>
      ))}
    </h2>
  )
}

export default SpokenTitle
