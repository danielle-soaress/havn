import { useTranslation } from 'react-i18next'
import symbol from '@/shared/brand/havn-symbol.svg'
import wordmark from '@/shared/brand/havn-wordmark.svg'
import { cn } from '@/shared/lib/utils.ts'

function HavnBanner({ className }: { className?: string }) {
  const { t } = useTranslation()
  return (
    <div
      role="img"
      aria-label={`Havn. ${t('common.claim')}`}
      className={cn(
        'pointer-events-none relative isolate flex flex-col items-center gap-6 overflow-hidden rounded-card bg-brand-ground px-6 py-16 text-center select-none md:px-12 md:py-20',
        className,
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-radial from-brand/24 to-transparent to-75%"
      />
      <img src={symbol} alt="" className="absolute top-4 right-4 -z-10 h-auto w-9 rotate-12 md:top-6 md:right-6 md:w-14" />
      <img src={symbol} alt="" className="absolute bottom-4 left-4 -z-10 h-auto w-9 -rotate-12 md:bottom-6 md:left-6 md:w-14" />
      <img src={wordmark} alt="" className="h-auto w-56 md:w-72" />
      <p className="max-w-[34ch] leading-snug font-semibold text-balance md:text-lg">{t('common.claim')}</p>
    </div>
  )
}

export default HavnBanner
