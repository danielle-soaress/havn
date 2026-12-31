import { cn } from '@/shared/lib/utils.ts'
import { BUTTERFLY_OUTLINE, BUTTERFLY_VIEW_BOX, BUTTERFLY_WINGS } from '../lib/butterflyShape.ts'
import './ClosingButterflies.css'

const wings = [
  { side: 'left', x: 0 },
  { side: 'right', x: 64 },
]

const flights = [
  'left-[3%] w-8 [--away:0.5rem] [--flight:10s] [--start:-6s] md:w-10 md:[--away:2.5rem]',
  'left-[11%] hidden w-18 [--away:5.5rem] [--flight:11s] [--start:0s] lg:block',
  'left-[24%] hidden w-12 [--away:-3.75rem] [--flight:9s] [--start:-4s] lg:block',
  'left-[75%] hidden w-14 [--away:-2rem] [--flight:10s] [--start:-2s] lg:block',
  'left-[81%] hidden w-10 [--away:1.25rem] [--flight:11s] [--start:-9.5s] lg:block',
  'left-[86%] w-10 [--away:0rem] [--flight:12s] [--start:-1s] md:w-18 lg:w-21 lg:[--away:2.5rem] lg:[--start:-7s]',
]

function ClosingButterflies() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10">
      {flights.map((flight) => (
        <div key={flight} className={cn('rising-butterfly absolute -bottom-10', flight)}>
          <svg viewBox={BUTTERFLY_VIEW_BOX} className="rising-wings w-full fill-brand-deep">
            <path d={BUTTERFLY_OUTLINE} />
          </svg>
        </div>
      ))}
      <div className="great-butterfly absolute -bottom-28 left-1/2 aspect-110/74 w-120 max-w-none -translate-x-1/2 md:-bottom-65 md:w-215">
        {wings.map(({ side, x }) => (
          <svg key={side} viewBox={BUTTERFLY_VIEW_BOX} className="closing-wing absolute inset-0 size-full overflow-visible">
            <clipPath id={`${side}-half`}>
              <rect x={x} y="20" width="64" height="90" />
            </clipPath>
            <g clipPath={`url(#${side}-half)`}>
              <path d={BUTTERFLY_OUTLINE} className="fill-brand-ground" />
              <path d={BUTTERFLY_WINGS} className="fill-brand-deep" />
            </g>
          </svg>
        ))}
      </div>
    </div>
  )
}

export default ClosingButterflies
