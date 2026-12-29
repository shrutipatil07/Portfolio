import { BookOpenCheck, Braces, Database, PanelsTopLeft, Server, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useSkills } from '../hooks/useSkills'

const categoryIcons: Record<string, LucideIcon> = {
  Programming: Braces,
  Frontend: PanelsTopLeft,
  Backend: Server,
  Database,
  Tools: Wrench,
  'CS Fundamentals': BookOpenCheck,
}

export function Skills() {
  useDocumentTitle('Skills')
  const { data: skills, error, isLoading, retry } = useSkills()

  return (
    <MainLayout contained={false}>
      <Container>
        <section className="pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
          <p className="eyebrow mb-5">Skills & tools</p>
          <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <h1 className="heading-display max-w-3xl text-4xl text-charcoal sm:text-6xl">
              A practical toolkit for <span className="text-brown-dark">building on the web.</span>
            </h1>
            <p className="max-w-md text-base leading-7 text-charcoal/70 lg:justify-self-end">
              Technologies and computer science foundations applied across academic and independent
              projects.
            </p>
          </div>
        </section>

        <section
          aria-labelledby="skills-list-title"
          className="border-t border-brown-light/45 py-8 sm:py-12"
        >
          <h2 className="sr-only" id="skills-list-title">
            Technical skills by category
          </h2>
          <AsyncContent
            emptyDescription="Skills will appear here once they are added to the portfolio."
            emptyTitle="No skills listed yet"
            error={error}
            isEmpty={!skills?.length}
            isLoading={isLoading}
            onRetry={retry}
          >
            <div className="grid gap-4 md:grid-cols-2">
              {(skills ?? []).map((category, index) => {
                const Icon = categoryIcons[category.name] ?? Braces
                const labelIndex = String(index + 1).padStart(2, '0')
                return (
                  <Card
                    as="article"
                    className={`p-6 sm:p-7 ${index === 0 ? 'md:col-span-2' : ''}`}
                    key={category.name}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="eyebrow">
                          {labelIndex} · {category.name}
                        </p>
                        <h3 className="heading-display mt-3 text-3xl text-charcoal">
                          {category.name}
                        </h3>
                      </div>
                      <span className="grid size-11 shrink-0 place-items-center rounded-button bg-beige text-brown-dark">
                        <Icon aria-hidden="true" size={21} strokeWidth={1.6} />
                      </span>
                    </div>
                    <p className="mt-4 max-w-lg text-sm leading-6 text-charcoal/70">
                      {category.description}
                    </p>
                    <ul
                      aria-label={`${category.name} technologies`}
                      className="mt-6 flex flex-wrap gap-2"
                    >
                      {category.technologies.map((technology) => (
                        <li key={technology}>
                          <Badge className="text-sm">{technology}</Badge>
                        </li>
                      ))}
                    </ul>
                  </Card>
                )
              })}
            </div>
          </AsyncContent>
        </section>

        <section className="pb-[var(--spacing-section)] pt-5">
          <div className="rounded-card border border-brown-light/55 bg-beige/55 px-6 py-8 sm:px-8">
            <p className="eyebrow">Always learning</p>
            <p className="mt-3 max-w-2xl font-display text-2xl text-charcoal sm:text-3xl">
              Strong foundations make room for better questions, better collaboration, and more
              useful work.
            </p>
          </div>
        </section>
      </Container>
    </MainLayout>
  )
}
