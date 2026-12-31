import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react'
import type { ComponentProps, RefObject } from 'react'
import IconButton from '@/shared/components/IconButton.tsx'

const SCROLL_STEP = 0.75

const directions = {
  back: { icon: CaretLeftIcon, sign: -1 },
  forward: { icon: CaretRightIcon, sign: 1 },
}

function ScrollArrow({
  list,
  direction,
  ...props
}: {
  list: RefObject<HTMLElement | null>
  direction: keyof typeof directions
} & Pick<ComponentProps<typeof IconButton>, 'label' | 'size' | 'className'>) {
  const { icon, sign } = directions[direction]
  return (
    <IconButton
      {...props}
      icon={icon}
      onClick={() => list.current?.scrollBy({ left: sign * SCROLL_STEP * list.current.clientWidth })}
    />
  )
}

export default ScrollArrow
