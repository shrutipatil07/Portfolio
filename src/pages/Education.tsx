import { Check, GraduationCap } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { Card } from '../components/ui/Card'
import { useEducation } from '../hooks/useEducation'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function Education() {
  useDocumentTitle('Education')
  const { data: education, error, isLoading, retry } = useEducation()

  return (
    <MainLayout contained={false}>
      <Container>
        <section className="pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
          <p className="eyebrow mb-5">Education</p>
          <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <h1 className="heading-display max-w-3xl text-4xl text-charcoal sm:text-6xl">
              Building a foundation for <span className="text-brown-dark">curious, useful work.</span>
            </h1>
            <p className="max-w-md text-base leading-7 text-charcoal/70 lg:justify-self-end">
              A record of formal academic study in computer engineering and foundational sciences.
            </p>
          </div>
        </section>

        <section
          aria-label="Education timeline"
          className="border-t border-brown-light/45 pb-[var(--spacing-section)] pt-10 sm:pt-14"
        >
          <AsyncContent
            emptyDescription="Education records will appear here once they are added."
            emptyTitle="No education records yet"
            error={error}
            isEmpty={!education?.length}
            isLoading={isLoading}
            onRetry={retry}
          >
            <ol className="relative ml-2 border-l border-brown-light/65 sm:ml-5">
              {(education ?? []).map((item) => (
                <li
                  className="relative pb-10 pl-8 last:pb-0 sm:pb-12 sm:pl-12"
                  key={`${item.institution}-${item.period}`}
                >
                  <span className="absolute -left-5 top-0 grid size-10 place-items-center rounded-full border border-brown-light/70 bg-ivory text-brown-dark shadow-card">
                    <GraduationCap aria-hidden="true" size={18} strokeWidth={1.7} />
                  </span>
                  <Card className="grid gap-5 p-6 sm:p-7 lg:grid-cols-[0.72fr_1.28fr]">
                    <div>
                      <p className="eyebrow">{item.period}</p>
                      <p className="mt-3 text-sm font-semibold text-brown-dark">
                        {item.institution}
                      </p>
                    </div>
                    <div>
                      <h2 className="heading-display text-2xl text-charcoal sm:text-3xl">
                        {item.degree}
                      </h2>
                      <p className="mt-3 text-sm leading-6 text-charcoal/72">{item.summary}</p>
                      <ul className="mt-5 space-y-2.5">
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
