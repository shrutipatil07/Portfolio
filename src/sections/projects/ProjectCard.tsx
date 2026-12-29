import { Code2, ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import type { Project } from '../../types/project'

type ProjectCardProps = {
  project: Project
  featured?: boolean
}

export function ProjectCard({ project, featured = false }: ProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const hasLiveDemo = Boolean(project.liveUrl && project.liveUrl !== project.githubUrl)

  useEffect(() => {
    setImageFailed(false)
  }, [project.image])

  return (
    <Card
      as="article"
      className={`group flex h-full flex-col overflow-hidden ${
        featured ? 'lg:grid lg:grid-cols-[1.15fr_0.85fr]' : ''
      }`}
      interactive
    >
      <div
        className={`relative overflow-hidden bg-beige ${
          featured ? 'min-h-72 sm:min-h-80 lg:min-h-full' : 'aspect-[4/3]'
        }`}
      >
        {project.image && !imageFailed ? (
          <img
            alt={project.imageAlt}
            className="size-full object-cover transition-transform duration-700 ease-[var(--ease-gentle)] group-hover:scale-[1.045]"
            decoding="async"
            loading={featured ? 'eager' : 'lazy'}
            onError={() => setImageFailed(true)}
            src={project.image}
          />
        ) : (
          <div className="relative grid size-full place-items-center bg-charcoal p-6 text-center">
            <div
              aria-hidden="true"
              className="absolute -bottom-10 -right-10 size-40 rounded-full bg-brown/45"
            />
            <span className="relative font-display text-2xl text-ivory">{project.title}</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-charcoal/30 via-transparent to-transparent"
        />
        <p className="absolute bottom-4 left-4 rounded-full border border-ivory/35 bg-charcoal/55 px-3 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm">
          {project.category}
        </p>
      </div>

      <div className={`flex flex-1 flex-col justify-between ${featured ? 'p-6 sm:p-9' : 'p-5 sm:p-6'}`}>
        <div>
          <p className="eyebrow">{featured ? 'Featured project' : project.category}</p>
          <h2
            className={`heading-display mt-3 text-charcoal ${
              featured ? 'text-3xl sm:text-5xl' : 'text-2xl'
            }`}
          >
            {project.title}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-6 text-charcoal/72">{project.description}</p>
          <ul
            aria-label={`${project.title} technologies`}
            className="mt-6 flex flex-wrap gap-2"
          >
            {project.technologies.map((technology) => (
              <li key={technology}>
                <Badge className="px-3 py-1" variant="muted">
                  {technology}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        {project.githubUrl || hasLiveDemo ? (
          <div className="mt-7 flex flex-wrap gap-2.5">
            {project.githubUrl ? (
              <a
                className="button button-secondary !min-h-10 !px-3.5"
                href={project.githubUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                <Code2 aria-hidden="true" size={16} /> GitHub
              </a>
            ) : null}
            {hasLiveDemo ? (
              <a
                className="button button-primary !min-h-10 !px-3.5"
                href={project.liveUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Live demo <ExternalLink aria-hidden="true" size={15} />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  )
}
