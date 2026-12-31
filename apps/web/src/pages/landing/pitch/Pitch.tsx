import { useTranslation } from 'react-i18next'
import PageHero from '@/pages/landing/components/PageHero.tsx'
import SitePage from '@/pages/landing/components/SitePage.tsx'
import streetSmall from '../assets/street-small.webp'
import street from '../assets/street.webp'
import PitchVideo from './components/PitchVideo.tsx'

function Pitch() {
  const { t } = useTranslation()
  return (
    <SitePage
      current="pitch"
      hero={<PageHero title={t('landing.pitch.title')} photo={{ wide: street, small: streetSmall }} photoClassName="object-[50%_80%]" />}
    >
      <PitchVideo />
    </SitePage>
  )
}

export default Pitch
