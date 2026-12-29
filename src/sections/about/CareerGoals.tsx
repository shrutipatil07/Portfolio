import { ArrowUpRight, Check } from 'lucide-react'
import { Link } from 'react-router-dom'

type CareerGoalsProps = {
  objectives?: readonly string[]
}

export function CareerGoals({ objectives = [] }: CareerGoalsProps) {
  return (
    <section className="pb-[var(--spacing-section)] pt-4">
      <div className="relative overflow-hidden rounded-card bg-charcoal px-6 py-10 text-ivory sm:px-10 sm:py-14 lg:px-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 size-65 rounded-full border border-ivory/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-12 size-60 rounded-full bg-brown/25 blur-3xl"
        />
        <div className="relative grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
          <div>
            <p className="eyebrow text-brown-light">Career goals</p>
            <h2 className="heading-display mt-4 text-3xl text-ivory sm:text-5xl">
              Ambitious about the work, grounded in the process.
            </h2>
          </div>
          <div>
            {objectives.length ? (
              <ul className="space-y-4">
                {objectives.map((objective) => (
                  <li className="flex gap-3 text-sm leading-6 text-ivory/80" key={objective}>
                    <Check
                      aria-hidden="true"
                      className="mt-1 shrink-0 text-brown-light"
                      size={15}
                      strokeWidth={2.2}
                    />
                    {objective}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm leading-6 text-ivory/75">
                Career objectives will appear here once added to your profile record.
              </p>
            )}
            <Link
              className="mt-7 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brown-light transition-colors hover:text-ivory focus-visible:outline-3 focus-visible:outline-ivory/50 focus-visible:outline-offset-3"
              to="/contact"
            >
              Let’s connect <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
