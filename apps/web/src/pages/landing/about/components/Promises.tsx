import { LockKeyIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import SiteContainer from '@/pages/landing/components/SiteContainer.tsx'
import Card from '@/shared/components/Card.tsx'
import { cn } from '@/shared/lib/utils.ts'
import handImage from '../../assets/hand-signal.webp'
import './Promises.css'

function VideoStaysHere() {
  const { t } = useTranslation()
  return (
    <div className="absolute inset-x-6 top-8 -bottom-4 flex flex-col items-center overflow-hidden rounded-t-card bg-brand-ground pt-6">
      <span className="flex items-center gap-2 rounded-full bg-brand px-4 py-2 text-sm font-bold text-brand-ground">
        <LockKeyIcon weight="fill" className="closing-lock size-icon-sm" />
        {t('landing.about.promises.video.scene')}
      </span>
      <img src={handImage} alt="" className="seen-hand mt-4 h-52 max-w-none object-contain" />
    </div>
  )
}

function NothingToSay() {
  const { t } = useTranslation()
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-1 px-6 text-5xl leading-[1.1] font-bold tracking-[-0.04em] text-brand-deep md:px-8 lg:text-[3.25rem]">
      {(['phone', 'words', 'noise'] as const).map((word) => (
        <span key={word} className="dropped-word relative w-fit">
          {t(`landing.about.promises.silence.${word}`)}
          <span className="dropped-word-line" />
        </span>
      ))}
    </div>
  )
}

function OpenCode() {
  return (
    <div className="absolute inset-x-6 top-8 -bottom-4 rounded-t-card bg-brand-ground px-5 py-6 text-sm leading-9 font-semibold md:px-6">
      {['gh repo clone danielle-soaress/havn', 'cd havn', 'pnpm install', 'pnpm dev'].map((line) => (
        <code key={line} className="arriving-line block truncate font-app">
          {line}
        </code>
      ))}
      <code className="arriving-line block font-app text-success">http://localhost:5173</code>
    </div>
  )
}

const promises: { name: 'video' | 'silence' | 'openSource'; scene: ReactNode; color: string }[] = [
  { name: 'video', scene: <VideoStaysHere />, color: 'bg-brand' },
  { name: 'silence', scene: <NothingToSay />, color: 'bg-brand-light' },
  { name: 'openSource', scene: <OpenCode />, color: 'bg-brand-deep' },
]

function Promises() {
  const { t } = useTranslation()
  return (
    <SiteContainer className="pb-16 md:pb-24">
      <ul className="grid gap-6 lg:grid-cols-3">
        {promises.map(({ name, scene, color }) => (
          <li key={name}>
            <Card as="article" flush className="flex h-full flex-col overflow-hidden">
              <div aria-hidden className={cn('relative h-68 overflow-hidden select-none', color)}>
                {scene}
              </div>
              <div className="flex flex-col gap-3 p-6 md:p-8">
                <h3 className="text-2xl leading-[1.15] font-bold tracking-[-0.01em] text-balance">
                  {t(`landing.about.promises.${name}.title`)}
                </h3>
                <p className="text-base text-muted-foreground">{t(`landing.about.promises.${name}.text`)}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </SiteContainer>
  )
}

export default Promises
