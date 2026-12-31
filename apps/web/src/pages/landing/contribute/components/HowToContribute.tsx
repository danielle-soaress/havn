import { Trans, useTranslation } from 'react-i18next'
import SectionTitle from '@/pages/landing/components/SectionTitle.tsx'
import Button from '@/shared/components/Button.tsx'
import Card from '@/shared/components/Card.tsx'
import TextLink from '@/shared/components/TextLink.tsx'
import { links } from '@/shared/lib/links.ts'

const steps = [
  {
    name: 'issue',
    actions: [
      { name: 'seeIssues', href: links.issues },
      { name: 'createIssue', href: links.newIssue },
    ],
  },
  { name: 'change', actions: [{ name: 'fork', href: links.fork }] },
  { name: 'pullRequest', actions: [{ name: 'createPullRequest', href: links.newPullRequest }] },
] as const

function HowToContribute() {
  const { t } = useTranslation()
  return (
    <section className="flex w-full flex-col gap-10">
      <div className="flex max-w-190 flex-col gap-6">
        <SectionTitle>{t('landing.contribute.howTo.title')}</SectionTitle>
        <p className="text-base text-muted-foreground md:text-lg">
          <Trans
            i18nKey="landing.contribute.howTo.text"
            components={{ guide: <TextLink href={links.gitHubGuide} tone="brand" underline /> }}
          />
        </p>
      </div>
      <ol className="grid gap-6 lg:grid-cols-3">
        {steps.map(({ name, actions }, index) => (
          <li key={name}>
            <Card as="article" flush className="flex h-full flex-col gap-3 p-6 md:p-8">
              <span
                aria-hidden
                className="mb-3 grid size-12 place-items-center rounded-full bg-brand text-xl font-bold text-brand-ground"
              >
                {index + 1}
              </span>
              <h3 className="text-2xl leading-[1.15] font-bold tracking-[-0.01em] text-balance">
                {t(`landing.contribute.howTo.steps.${name}.title`)}
              </h3>
              <p className="text-base text-muted-foreground">{t(`landing.contribute.howTo.steps.${name}.text`)}</p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {actions.map((action) => (
                  <Button key={action.name} href={action.href} variant="soft" size="sm">
                    {t(`landing.contribute.howTo.actions.${action.name}`)}
                  </Button>
                ))}
              </div>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default HowToContribute
