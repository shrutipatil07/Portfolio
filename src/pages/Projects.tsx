import { ArrowDown } from 'lucide-react'
import { AsyncContent } from '../components/common/AsyncContent'
import { Container } from '../components/common/Container'
import { MainLayout } from '../components/layout/MainLayout'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProjects } from '../hooks/useProjects'
import { ProjectGrid } from '../sections/projects/ProjectGrid'

export function Projects() {
  useDocumentTitle('Projects')
  const { data: projects, error, isLoading, retry } = useProjects()

  return (
    <MainLayout contained={false}>
      <Container>
        <section className="pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
          <p className="eyebrow mb-5">Selected projects</p>
          <div className="grid gap-8 lg:grid-cols-[1.18fr_0.82fr] lg:items-end">
            <h1 className="heading-display max-w-4xl text-4xl text-charcoal sm:text-6xl">
              Making digital experiences <span className="text-brown-dark">feel considered.</span>
            </h1>
            <p className="max-w-md text-base leading-7 text-charcoal/70 lg:justify-self-end">
              Academic and independent builds focused on relational schema design, Java application
              architecture, and practical web engineering.
            </p>
          </div>
          <a
            className="mt-10 inline-flex items-center gap-3 rounded-sm text-sm font-medium text-taupe transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3"
            href="#project-grid"
          >
            <span className="grid size-10 place-items-center rounded-full border border-brown-light/70">
              <ArrowDown aria-hidden="true" size={17} />
            </span>
            Browse the work
          </a>
        </section>

        <section
          className="border-t border-brown-light/45 pb-[var(--spacing-section)] pt-8 sm:pt-12"
          id="project-grid"
        >
          <AsyncContent
            emptyDescription="New projects will appear here as they are added."
            emptyTitle="No projects yet"
            error={error}
            isEmpty={!projects?.length}
            isLoading={isLoading}
            onRetry={retry}
          >
            <ProjectGrid projects={projects ?? []} />
          </AsyncContent>
        </section>
      </Container>
    </MainLayout>
  )
}
