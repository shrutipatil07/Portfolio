import type { Project } from '../../types/project'
import { ProjectCard } from './ProjectCard'

type ProjectGridProps = {
  projects: readonly Project[]
}

export function ProjectGrid({ projects }: ProjectGridProps) {
  const featuredProject = projects.find((project) => project.featured) ?? projects[0]
  const otherProjects = projects.filter((project) => project.id !== featuredProject?.id)
  const gridCols =
    otherProjects.length === 1
      ? 'grid-cols-1'
      : otherProjects.length === 2
        ? 'md:grid-cols-2'
        : 'md:grid-cols-2 lg:grid-cols-3'

  return (
    <div>
      {featuredProject ? <ProjectCard featured project={featuredProject} /> : null}
      {otherProjects.length ? (
        <div className={`mt-5 grid gap-5 ${gridCols}`}>
          {otherProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      ) : null}
    </div>
  )
}
