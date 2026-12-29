import { Code2, GraduationCap, Sparkles } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { Badge } from '../components/ui/Badge'
import { Section } from '../components/ui/Section'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEducation } from '../hooks/useEducation'
import { useProfile } from '../hooks/useProfile'
import { AboutIntro } from '../sections/about/AboutIntro'
import { CareerGoals } from '../sections/about/CareerGoals'

const journeyIcons = [GraduationCap, Sparkles, Code2]

export function About() {
  const {
    data: profile,
    error: profileError,
    isLoading: profileLoading,
    retry: retryProfile,
  } = useProfile()
  const {
    data: education,
    error: educationError,
    isLoading: educationLoading,
    retry: retryEducation,
  } = useEducation()
  useDocumentTitle('About', profile?.name)

  return (
    <MainLayout
      contained={false}
      name={profile?.name}
      role={profile?.role}
      socialLinks={profile?.socialLinks}
    >
      <Container>
        <AsyncContent
          emptyDescription="Add a primary record to public.profiles in Supabase to populate your About section."
          emptyTitle="No profile record yet"
          error={profileError}
          isEmpty={!profile}
          isLoading={profileLoading}
          onRetry={retryProfile}
        >
          <AboutIntro introduction={profile?.introduction} role={profile?.role} />
        </AsyncContent>
      </Container>

      <Section id="journey" muted>
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
          <div>
            <p className="eyebrow mb-4">Academic journey</p>
            <h2 className="heading-display text-3xl text-charcoal sm:text-4xl">
              Learning to build with intention.
            </h2>
            {profile?.story ? (
              <p className="mt-5 text-base leading-7 text-charcoal/70">{profile.story}</p>
            ) : null}
          </div>

          <AsyncContent
            emptyDescription="Education entries will appear here once added to Supabase."
            emptyTitle="No education records yet"
            error={educationError}
            isEmpty={!education?.length}
            isLoading={educationLoading}
            onRetry={retryEducation}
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
            {profile?.interests.length ? (
              <div className="mt-7 flex flex-wrap gap-2.5">
                {profile.interests.map((interest) => (
                  <Badge className="px-4 py-2 text-sm" key={interest} variant="subtle">
                    {interest}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm text-taupe">
                Technical interests will appear here once added to your profile record.
              </p>
            )}
          </div>

          <div>
            <p className="eyebrow mb-4">Development journey</p>
            <h2 className="heading-display text-3xl text-charcoal sm:text-4xl">
              From making pages to shaping systems.
            </h2>
            {profile?.developmentJourney.length ? (
              <ol className="mt-7 space-y-5">
                {profile.developmentJourney.map((item, index) => {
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
            ) : (
              <p className="mt-6 text-sm text-taupe">
                Development milestones will appear here once added to your profile record.
              </p>
            )}
          </div>
        </section>

        <CareerGoals objectives={profile?.objectives} />
      </Container>
    </MainLayout>
  )
}
