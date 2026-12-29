import { ArrowRight, BookOpenCheck, Braces, Code2, Database, Layers3, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AsyncContent } from '../../components/common/AsyncContent'
import { SectionHeading } from '../../components/common/SectionHeading'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { useSkills } from '../../hooks/useSkills'

const categoryIcons: Record<string, LucideIcon> = {
  Programming: Braces,
  Frontend: Code2,
  Backend: Layers3,
  Database,
  Tools: Wrench,
  'CS Fundamentals': BookOpenCheck,
}

export function SkillsOverview() {
  const { data: skills, error, isLoading, retry } = useSkills()
  const previewCategories = (skills ?? []).slice(0, 3)

  return (
    <section className="section">
      <SectionHeading
        align="center"
        description="Core areas I am learning and applying through academic and independent work."
        eyebrow="Capabilities"
        title="Skills I use in projects."
      />
      <div className="mt-10">
        <AsyncContent
          emptyDescription="Skill categories will appear here once added to Supabase."
          emptyTitle="No skills listed yet"
          error={error}
          isEmpty={!previewCategories.length}
          isLoading={isLoading}
          onRetry={retry}
        >
          <div className="grid gap-4 md:grid-cols-3">
            {previewCategories.map((category) => {
              const Icon = categoryIcons[category.name] ?? Code2
              return (
                <Card as="article" className="p-6" interactive key={category.name}>
                  <span className="grid size-11 place-items-center rounded-button bg-beige text-brown-dark">
                    <Icon aria-hidden="true" size={21} strokeWidth={1.6} />
                  </span>
                  <h3 className="mt-5 font-display text-2xl text-charcoal">{category.name}</h3>
                  <p className="mt-3 text-sm leading-6 text-charcoal/70">{category.description}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {category.technologies.slice(0, 4).map((tech) => (
                      <Badge className="px-2.5 py-1" key={tech} variant="muted">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </Card>
              )
            })}
          </div>
        </AsyncContent>
      </div>
      <div className="mt-9 text-center">
        <Link
          className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brown-dark transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3"
          to="/skills"
        >
          Explore all skills <ArrowRight aria-hidden="true" size={16} />
        </Link>
      </div>
    </section>
  )
}
