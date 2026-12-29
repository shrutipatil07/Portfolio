import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProfile } from '../hooks/useProfile'
import { ContactCTA } from '../sections/home/ContactCTA'
import { FeaturedProjects } from '../sections/home/FeaturedProjects'
import { Hero } from '../sections/home/Hero'
import { Introduction } from '../sections/home/Introduction'
import { SkillsOverview } from '../sections/home/SkillsOverview'

export function Home() {
  const { data: profile } = useProfile()
  useDocumentTitle(undefined, profile?.name)

  return (
    <MainLayout
      contained={false}
      name={profile?.name}
      role={profile?.role}
      socialLinks={profile?.socialLinks}
    >
      <Container>
        <Hero introduction={profile?.introduction} role={profile?.role} />
        <Introduction
          imageSrc={profile?.profileImage ?? undefined}
          name={profile?.name}
          story={profile?.story}
        />
      </Container>
      <FeaturedProjects />
      <Container>
        <SkillsOverview />
        <ContactCTA />
      </Container>
    </MainLayout>
  )
}
