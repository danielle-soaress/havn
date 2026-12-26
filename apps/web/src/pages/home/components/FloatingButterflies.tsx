import symbol from '@/shared/brand/havn-symbol-lilac.svg'
import { cn } from '@/shared/lib/utils.ts'

const butterflies = [
  'top-6 left-[10%] w-11 opacity-70 [--tilt:-18deg] [--drift:9s] lg:top-[16%] lg:left-[calc((50%-380px)*0.22)] lg:w-32',
  'top-7 right-[14%] w-9 opacity-45 [--tilt:14deg] [--drift:12s] lg:top-[13%] lg:right-[calc((50%-380px)*0.52)] lg:w-24',
  'bottom-7 left-[16%] w-9 opacity-45 [--tilt:20deg] [--drift:11s] lg:bottom-[14%] lg:left-[calc((50%-380px)*0.5)] lg:w-26',
  'bottom-5 right-[12%] w-12 opacity-70 [--tilt:-12deg] [--drift:10s] lg:bottom-[17%] lg:right-[calc((50%-380px)*0.2)] lg:w-36',
  'hidden opacity-35 [--tilt:10deg] [--drift:13s] lg:block lg:top-[47%] lg:left-[calc((50%-380px)*0.3)] lg:w-20',
  'hidden opacity-40 [--tilt:-24deg] [--drift:14s] lg:block lg:top-[45%] lg:right-[calc((50%-380px)*0.3)] lg:w-22',
]

function FloatingButterflies() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {butterflies.map((position) => (
        <img key={position} src={symbol} alt="" className={cn('floating-butterfly absolute h-auto', position)} />
      ))}
    </div>
  )
}

export default FloatingButterflies
