import { useTranslation } from 'react-i18next'

function Loading() {
  const { t } = useTranslation()
  return (
    <p
      role="status"
      className="grid min-h-dvh animate-in place-items-center font-app font-semibold text-muted-foreground delay-500 duration-300 fill-mode-backwards fade-in"
    >
      {t('monitoringCenter.loading')}
    </p>
  )
}

export default Loading
