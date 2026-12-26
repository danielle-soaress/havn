import { cn } from '@/shared/lib/utils.ts'

function PageHero({ title, photo, photoClassName }: { title: string; photo: string; photoClassName?: string }) {
  return (
    <section className="relative isolate flex min-h-80 items-end overflow-hidden rounded-[1.75rem] bg-brand-ground p-6 md:min-h-120 md:p-12">
      <div aria-hidden className="absolute inset-0 -z-10 bg-brand">
        <img
          src={photo}
          alt=""
          className={cn(
            'size-full object-cover mix-blend-multiply brightness-135 contrast-110 grayscale',
            photoClassName,
          )}
        />
        <div className="absolute inset-0 bg-linear-to-b from-brand-ground/30 via-brand-ground/35 via-45% to-brand-ground/90" />
      </div>
      <h1 className="text-[clamp(3rem,11vw,6rem)] leading-[1.05] font-bold tracking-[-0.035em]">{title}</h1>
    </section>
  )
}

export default PageHero
