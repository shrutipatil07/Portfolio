import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { aboutProfile } from '../data/profile'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ContactCTA } from '../sections/home/ContactCTA'
import { FeaturedProjects } from '../sections/home/FeaturedProjects'
import { Hero } from '../sections/home/Hero'
import { Introduction } from '../sections/home/Introduction'
import { SkillsOverview } from '../sections/home/SkillsOverview'

export function Home() {
  useDocumentTitle()

  return (
    <MainLayout contained={false}>
      <Container>
        <Hero />
        <Introduction imageSrc={aboutProfile.profileImage} name={aboutProfile.name} />
      </Container>
      <FeaturedProjects />
      <Container>
        <SkillsOverview />
        <ContactCTA />
      </Container>
    </MainLayout>
  )
}
