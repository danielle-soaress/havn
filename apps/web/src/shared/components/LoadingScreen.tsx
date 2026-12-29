import type { ReactNode } from 'react'
import FlyingButterfly from '@/shared/components/FlyingButterfly.tsx'

function LoadingScreen({
  description,
  image = <FlyingButterfly />,
  notice,
}: {
  description: string
  image?: ReactNode
  notice?: ReactNode
}) {
  return (
    <main
      role="status"
      className="flex min-h-dvh flex-1 animate-in flex-col items-center justify-center gap-10 bg-radial-[ellipse_60%_55%_at_50%_42%] from-brand-deep/45 to-transparent px-6 py-12 text-center font-app duration-300 fade-in"
    >
      {image}
      <p className="text-2xl leading-tight font-bold">{description}</p>
      {notice && <div className="w-full max-w-120 text-left">{notice}</div>}
    </main>
  )
}

export default LoadingScreen
