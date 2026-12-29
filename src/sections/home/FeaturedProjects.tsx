import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsyncContent } from '../../components/common/AsyncContent'
import { SectionHeading } from '../../components/common/SectionHeading'
import { Section } from '../../components/ui/Section'
import { useFeaturedProjects } from '../../hooks/useProjects'
import { ProjectCard } from '../projects/ProjectCard'

export function FeaturedProjects() {
  const { data: showcased, error, isLoading, retry } = useFeaturedProjects(3)

  return (
    <Section aria-labelledby="featured-projects-heading" muted>
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <SectionHeading
          description="Academic and independent systems spanning relational databases, Java architecture, and web applications."
          eyebrow="Selected work"
          title={<span id="featured-projects-heading">Featured projects.</span>}
        />
        <Link
          className="inline-flex shrink-0 items-center gap-1.5 rounded-sm text-sm font-semibold text-brown-dark transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3"
          to="/projects"
        >
          View all projects <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>

      <div className="mt-10">
        <AsyncContent
          emptyDescription="Featured projects will appear here once added."
          emptyTitle="No projects yet"
          error={error}
          isEmpty={!showcased?.length}
          isLoading={isLoading}
          onRetry={retry}
        >
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {(showcased ?? []).map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </AsyncContent>
      </div>
    </Section>
  )
}
