import { BellIcon } from '@phosphor-icons/react'
import handClosed from '../assets/hand-closed.webp'
import handOpen from '../assets/hand-open.webp'
import handThumbFolded from '../assets/hand-thumb-folded.webp'

function AlertPicture() {
  return (
    <div className="flex size-full items-center justify-center bg-brand-light p-4 md:p-8">
      <div className="flex w-full max-w-105 flex-col gap-5 rounded-card bg-brand-ground p-5 md:gap-6 md:p-7">
        <div className="flex items-center gap-4">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-destructive text-brand-ground md:size-14">
            <BellIcon weight="fill" className="size-icon-lg" />
          </span>
          <p className="text-lg leading-snug font-bold md:text-xl">
            Câmera traseira
            <span className="block text-sm font-semibold text-muted-foreground">Ônibus 2041</span>
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[handOpen, handThumbFolded, handClosed].map((photo) => (
            <span key={photo} className="aspect-4/5 overflow-hidden rounded-control bg-brand-deep pt-2">
              <img src={photo} alt="" loading="lazy" className="size-full object-contain" />
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default AlertPicture
