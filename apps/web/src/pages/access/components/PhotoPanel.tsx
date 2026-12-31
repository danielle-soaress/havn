import wordmark from '@/shared/brand/havn-wordmark.svg'
import Photo, { type PhotoFile } from '@/shared/components/Photo.tsx'
import { links } from '@/shared/lib/links.ts'
import { cn } from '@/shared/lib/utils.ts'

function PhotoPanel({
  photo,
  photoClassName,
  frameClassName = '-inset-px',
  claim,
  className,
}: {
  photo: PhotoFile
  photoClassName?: string
  frameClassName?: string
  claim: string
  className?: string
}) {
  return (
    <section
      className={cn(
        'relative isolate flex flex-col justify-between gap-16 overflow-hidden bg-brand-ground p-6 md:px-14 md:py-12 lg:sticky lg:top-0 lg:h-svh lg:self-start',
        className,
      )}
    >
      <div className="absolute inset-0 -z-10 [container-type:size]">
        <div className={cn('absolute bg-brand-medium', frameClassName)}>
          <Photo file={photo} className={cn('size-full object-cover mix-blend-multiply', photoClassName)} />
        </div>
        <div className="absolute -inset-px bg-[linear-gradient(180deg,color-mix(in_srgb,var(--brand-ground)_55%,transparent),color-mix(in_srgb,var(--brand-ground)_10%,transparent)_35%,color-mix(in_srgb,var(--brand-ground)_88%,transparent)_80%)]" />
      </div>
      <a href={links.home} className="self-start focus-ring rounded-focus">
        <img src={wordmark} alt="Havn" className="h-10 w-auto lg:h-14" />
      </a>
      <p className="max-w-[22ch] text-2xl text-balance leading-[1.15] font-bold tracking-[-0.015em] lg:text-[clamp(1.75rem,2.8vw,2.5rem)]">{claim}</p>
    </section>
  )
}

export default PhotoPanel
