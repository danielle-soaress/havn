import { BellIcon, GearSixIcon, VideoCameraIcon } from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import { cn } from '@/shared/lib/utils.ts'

const items = [
  { name: 'central', icon: BellIcon },
  { name: 'points', icon: VideoCameraIcon },
  { name: 'settings', icon: GearSixIcon },
] as const

function CenterMenu({ alertCount }: { alertCount: number }) {
  const { t } = useTranslation()
  return (
    <div className="hidden w-47 shrink-0 flex-col gap-8 px-3 pt-8 lg:flex">
      <img src={wordmark} alt="" className="ml-2.5 h-5.5 w-auto self-start" />
      <div className="flex flex-col gap-1.5">
        {items.map(({ name, icon: ItemIcon }) => (
          <span
            key={name}
            className={cn(
              'flex h-10 items-center gap-2.5 rounded-full pr-2 pl-3.5 text-xs font-semibold',
              name === 'central' ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-muted-foreground',
            )}
          >
            <ItemIcon className="size-4" />
            {t(`monitoringCenter.sections.${name}.label`)}
            {name === 'central' && (
              <span
                className={cn(
                  'ml-auto grid size-5.5 place-items-center rounded-full bg-destructive text-sidebar transition-opacity duration-300',
                  alertCount === 0 && 'opacity-0',
                )}
              >
                1
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

export default CenterMenu
