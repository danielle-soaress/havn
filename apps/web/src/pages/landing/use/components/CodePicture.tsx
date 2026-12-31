import { cn } from '@/shared/lib/utils.ts'
import HighlightedCode from './HighlightedCode.tsx'

const blocks = [
  ["import { Engine } from '@havn/sfh-detector'"],
  ["const detector = new Engine(gestureRules, 'standard', camera)", 'const signals = detector.push(frame)'],
  ['if (signals.length > 0) callForHelp()'],
]

function CodePicture() {
  return (
    <div className="flex size-full items-center justify-center bg-brand-light p-4 md:p-8">
      <div className="flex w-full flex-col gap-4 rounded-card bg-brand-ground p-5 text-sm leading-relaxed font-semibold md:gap-5 md:p-8 md:text-base">
        {blocks.map((lines) => (
          <div key={lines[0]}>
            {lines.map((line, index) => (
              <HighlightedCode key={line} className={cn('pl-4 -indent-4', index > 0 && 'mt-1')}>
                {line}
              </HighlightedCode>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

export default CodePicture
