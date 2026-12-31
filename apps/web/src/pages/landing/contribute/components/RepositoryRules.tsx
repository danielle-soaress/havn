import { useTranslation } from 'react-i18next'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import Button from '@/shared/components/Button.tsx'
import { GITHUB_URL, links } from '@/shared/lib/links.ts'
import RuledCommit from './RuledCommit.tsx'

function RepositoryRules() {
  const { t } = useTranslation()
  return (
    <section className="grid w-full overflow-hidden rounded-card bg-card lg:grid-cols-2">
      <div className="flex flex-col items-start justify-center gap-6 p-6 py-10 md:p-12 lg:min-h-130">
        <SectionTitle>{t('landing.contribute.rules.title')}</SectionTitle>
        <p className="text-base text-muted-foreground md:text-lg">{t('landing.contribute.rules.text')}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Button href={links.contributionGuide} arrow>
            {t('landing.contribute.rules.action')}
          </Button>
          <Button href={GITHUB_URL} variant="soft">
            {t('common.viewOnGitHub')}
          </Button>
        </div>
      </div>
      <RuledCommit />
    </section>
  )
}

export default RepositoryRules
