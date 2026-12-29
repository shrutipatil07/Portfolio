import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { m } from 'motion/react'
import { Link } from 'react-router-dom'

type HeroProps = {
  role?: string
  introduction?: string
}

export function Hero({ role, introduction }: HeroProps) {
  return (
    <section className="relative overflow-hidden pb-12 pt-14 sm:pb-16 sm:pt-20 lg:pb-20 lg:pt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-25 -top-30 size-95 rounded-full bg-beige/80 blur-3xl"
      />
      <div className="relative grid items-end gap-12 lg:grid-cols-[1fr_auto]">
        <m.div
          animate={{ opacity: 1, y: 0 }}
          initial={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {role ? <p className="eyebrow mb-5">{role}</p> : null}
          <h1 className="heading-display max-w-4xl text-4xl text-charcoal sm:text-6xl lg:text-7xl">
            Building software from
            <span className="block text-brown-dark">data models to web apps.</span>
          </h1>
          <p className="mt-7 max-w-xl text-base leading-7 text-charcoal/75 sm:text-lg sm:leading-8">
            {introduction ||
              'Connect Supabase environment variables and add a profile record to display your personal introduction here.'}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link className="button button-primary" to="/projects">
              View projects <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
            <a className="button button-secondary" href="#contact">
              Contact me
            </a>
          </div>
        </m.div>

        <m.a
          animate={{ opacity: 1 }}
          className="group hidden items-center gap-3 self-end text-sm font-medium text-taupe transition-colors hover:text-charcoal lg:inline-flex"
          href="#introduction"
          initial={{ opacity: 0 }}
          transition={{ delay: 0.25, duration: 0.5 }}
        >
          <span className="grid size-10 place-items-center rounded-full border border-brown-light/70 transition-transform duration-200 group-hover:translate-y-1">
            <ArrowDown aria-hidden="true" size={17} />
          </span>
          Scroll to discover
        </m.a>
      </div>
    </section>
  )
}
