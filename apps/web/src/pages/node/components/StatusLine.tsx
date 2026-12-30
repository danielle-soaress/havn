import { CornersOutIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import IconButton from '@/shared/components/IconButton.tsx'
import { formatTime } from '@/shared/lib/time.ts'

function StatusLine({ name, status, message }: { name: string; status: string; message?: string }) {
  const { t } = useTranslation()
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="absolute inset-x-0 bottom-0 flex h-9 items-center gap-2.5 bg-background/82 pr-1 pl-4 text-xs whitespace-nowrap text-foreground/72">
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-foreground/45" />
      <span className="truncate">{name}</span>
      <span aria-hidden className="opacity-50">
        ·
      </span>
      <span role="status">{status}</span>
      {message && (
        <>
          <span aria-hidden className="opacity-50">
            ·
          </span>
          <span className="truncate">{message}</span>
        </>
      )}
      <time className="ml-auto tabular-nums">{formatTime(now)}</time>
      {document.fullscreenEnabled && (
        <IconButton
          icon={CornersOutIcon}
          label={t('node.fullScreen')}
          variant="ghost"
          size="sm"
          onClick={() => void document.documentElement.requestFullscreen()}
        />
      )}
    </div>
  )
}

export default StatusLine
