import { ArrowRight, Code2, Database, Layers3 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SectionHeading } from '../../components/common/SectionHeading'
import { Card } from '../../components/ui/Card'

const capabilities = [
  {
    title: 'Database design',
    description: 'Normalized relational schemas, SQL querying, and referential integrity with MySQL and MS-SQL.',
    icon: Database,
  },
  {
    title: 'Application architecture',
    description: 'Modular Java and Python applications built with OOP principles, MVC structure, and REST APIs.',
    icon: Layers3,
  },
  {
    title: 'Web interfaces',
    description: 'Responsive, approachable front ends crafted with HTML, CSS, JavaScript, and React.',
    icon: Code2,
  },
] as const

export function SkillsOverview() {
  return (
    <section className="section">
      <SectionHeading
        align="center"
        description="Core areas I am learning and applying through academic and independent work."
        eyebrow="Capabilities"
        title="Skills I use in projects."
      />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {capabilities.map(({ title, description, icon: Icon }) => (
          <Card as="article" className="p-6" interactive key={title}>
            <span className="grid size-11 place-items-center rounded-button bg-beige text-brown-dark">
              <Icon aria-hidden="true" size={21} strokeWidth={1.6} />
            </span>
            <h3 className="mt-5 font-display text-2xl text-charcoal">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-charcoal/70">{description}</p>
          </Card>
        ))}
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
