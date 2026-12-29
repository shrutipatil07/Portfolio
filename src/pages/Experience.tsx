import { Award, BriefcaseBusiness, Check, ExternalLink } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { Card } from '../components/ui/Card'
import { useExperience } from '../hooks/useExperience'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function Experience() {
  useDocumentTitle('Experience')
  const { data: experience, error, isLoading, retry } = useExperience()

  return (
    <MainLayout contained={false}>
      <Container>
        <section className="pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
          <p className="eyebrow mb-5">Experience</p>
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <h1 className="heading-display max-w-3xl text-4xl text-charcoal sm:text-6xl">
              Learning by making, <span className="text-brown-dark">one project at a time.</span>
            </h1>
            <p className="max-w-md text-base leading-7 text-charcoal/70 lg:justify-self-end">
              Academic and independent software development work, along with verified certifications
              and hackathons. Currently seeking Software Engineer internship and entry-level roles.
            </p>
          </div>
        </section>

        <section
          aria-label="Experience timeline"
          className="border-t border-brown-light/45 pb-[var(--spacing-section)] pt-10 sm:pt-14"
        >
          <AsyncContent
            emptyDescription="Experience records will appear here once they are added."
            emptyTitle="No experience records yet"
            error={error}
            isEmpty={!experience?.length}
            isLoading={isLoading}
            onRetry={retry}
          >
            <ol className="relative ml-2 border-l border-brown-light/65 sm:ml-5">
              {(experience ?? []).map((item) => (
                <li
                  className="relative pb-10 pl-8 last:pb-0 sm:pb-12 sm:pl-12"
                  key={`${item.organization}-${item.duration}`}
                >
                  <span className="absolute -left-5 top-0 grid size-10 place-items-center rounded-full border border-brown-light/70 bg-ivory text-brown-dark shadow-card">
                    <BriefcaseBusiness aria-hidden="true" size={18} strokeWidth={1.7} />
                  </span>
                  <Card as="article" className="p-6 sm:p-7">
                    <div className="grid gap-4 border-b border-brown-light/45 pb-6 lg:grid-cols-[0.8fr_1.2fr]">
                      <div>
                        <p className="eyebrow">{item.duration}</p>
                        <p className="mt-3 text-sm font-semibold text-brown-dark">
                          {item.organization}
                        </p>
                      </div>
                      <div>
                        <h2 className="heading-display text-2xl text-charcoal sm:text-3xl">
                          {item.position}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-charcoal/72">{item.summary}</p>
                      </div>
                    </div>

                    {item.responsibilities.length ? (
                      <div className="mt-6">
                        <h3 className="text-xs font-bold uppercase tracking-[0.13em] text-taupe">
                          Key work
                        </h3>
                        <ul className="mt-3 space-y-2.5">
                          {item.responsibilities.map((responsibility) => (
                            <li
                              className="flex gap-2.5 text-sm leading-6 text-charcoal/75"
                              key={responsibility}
                            >
                              <Check
                                aria-hidden="true"
                                className="mt-1 shrink-0 text-brown-dark"
                                size={14}
                                strokeWidth={2.2}
                              />
                              {responsibility}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {item.achievements.length ? (
                      <div className="mt-6 border-t border-brown-light/45 pt-6">
                        <h3 className="text-xs font-bold uppercase tracking-[0.13em] text-taupe">
                          Achievements
                        </h3>
                        <ul className="mt-3 space-y-2.5">
                          {item.achievements.map((achievement) => (
                            <li
                              className="flex gap-2.5 text-sm leading-6 text-charcoal/75"
                              key={achievement}
                            >
                              <Check
                                aria-hidden="true"
                                className="mt-1 shrink-0 text-brown-dark"
                                size={14}
                                strokeWidth={2.2}
                              />
                              {achievement}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {item.certifications?.length ? (
                      <div className="mt-7 border-t border-brown-light/45 pt-6">
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.13em] text-charcoal">
                          <Award aria-hidden="true" className="text-brown-dark" size={15} />
                          Certifications & hackathons
                        </h3>
                        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                          {item.certifications.map((certification) => (
                            <li key={certification.title}>
                              <a
                                className="group inline-flex items-start gap-2 rounded-sm text-sm font-semibold leading-6 text-brown-dark transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-2"
                                href={certification.url}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                <Check
                                  aria-hidden="true"
                                  className="mt-1 shrink-0"
                                  size={14}
                                  strokeWidth={2.5}
                                />
                                <span>{certification.title}</span>
                                <ExternalLink
                                  aria-hidden="true"
                                  className="mt-1 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                  size={13}
                                />
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </Card>
                </li>
              ))}
            </ol>
          </AsyncContent>
        </section>
      </Container>
    </MainLayout>
  )
}
