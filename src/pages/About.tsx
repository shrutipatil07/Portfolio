import { Code2, GraduationCap, Sparkles } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { Badge } from '../components/ui/Badge'
import { Section } from '../components/ui/Section'
import { aboutProfile } from '../data/profile'
import { useEducation } from '../hooks/useEducation'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { AboutIntro } from '../sections/about/AboutIntro'
import { CareerGoals } from '../sections/about/CareerGoals'

const journeyIcons = [GraduationCap, Sparkles, Code2]

export function About() {
  useDocumentTitle('About')
  const { data: education, error, isLoading, retry } = useEducation()

  return (
    <MainLayout contained={false}>
      <Container>
        <AboutIntro />
      </Container>

      <Section id="journey" muted>
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-4">Academic journey</p>
            <h2 className="heading-display text-3xl text-charcoal sm:text-4xl">
              Learning to build with intention.
            </h2>
            <p className="mt-5 text-base leading-7 text-charcoal/70">{aboutProfile.story}</p>
          </div>

          <AsyncContent
            emptyDescription="Education entries will appear here once added."
            emptyTitle="No education records yet"
            error={error}
            isEmpty={!education?.length}
            isLoading={isLoading}
            onRetry={retry}
          >
            <ol className="divide-y divide-brown-light/45 border-t border-brown-light/45">
              {(education ?? []).map((entry) => (
                <li
                  className="grid gap-3 py-6 sm:grid-cols-[8.5rem_1fr]"
                  key={`${entry.institution}-${entry.period}`}
                >
                  <p className="eyebrow pt-1">{entry.period}</p>
                  <div>
                    <h3 className="font-display text-2xl text-charcoal">{entry.degree}</h3>
                    <p className="mt-1 text-sm font-medium text-brown-dark">{entry.institution}</p>
                    <p className="mt-3 text-sm leading-6 text-charcoal/70">{entry.summary}</p>
                  </div>
                </li>
              ))}
            </ol>
          </AsyncContent>
        </div>
      </Section>

      <Container>
        <section className="section grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className="eyebrow mb-4">Technical interests</p>
            <h2 className="heading-display text-3xl text-charcoal sm:text-4xl">
              The questions I like to spend time with.
            </h2>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {aboutProfile.interests.map((interest) => (
                <Badge className="px-4 py-2 text-sm" key={interest} variant="subtle">
                  {interest}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-4">Development journey</p>
            <h2 className="heading-display text-3xl text-charcoal sm:text-4xl">
              From making pages to shaping systems.
            </h2>
            <ol className="mt-7 space-y-5">
              {aboutProfile.developmentJourney.map((item, index) => {
                const Icon = journeyIcons[index % journeyIcons.length]
                return (
                  <li className="flex gap-4" key={item}>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-beige text-brown-dark">
                      <Icon aria-hidden="true" size={17} strokeWidth={1.7} />
                    </span>
                    <p className="pt-1 text-sm leading-6 text-charcoal/75">{item}</p>
                  </li>
                )
              })}
            </ol>
          </div>
        </section>

        <CareerGoals />
      </Container>
    </MainLayout>
  )
}
