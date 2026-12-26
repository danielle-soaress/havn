import SiteContainer from '@/shared/components/SiteContainer.tsx'
import SitePage from '@/shared/components/SitePage.tsx'
import AudienceSection from './components/AudienceSection.tsx'
import HomeHero from './components/HomeHero.tsx'
import HowItWorksSection from './components/HowItWorksSection.tsx'
import ProblemSection from './components/ProblemSection.tsx'
import SolutionSection from './components/SolutionSection.tsx'

function Home() {
  return (
    <SitePage current="home" hero={<HomeHero />}>
      <ProblemSection />
      <SolutionSection />
      <SiteContainer>
        <HowItWorksSection />
      </SiteContainer>
      <AudienceSection />
    </SitePage>
  )
}

export default Home
