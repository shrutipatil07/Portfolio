import { ArrowDown } from 'lucide-react'
import { m } from 'motion/react'

type AboutIntroProps = {
  role?: string
  introduction?: string
}

export function AboutIntro({ role, introduction }: AboutIntroProps) {
  return (
    <section className="pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
      <m.div
        animate={{ opacity: 1, y: 0 }}
        initial={{ opacity: 0, y: 14 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="eyebrow mb-5">About me</p>
        <div className="max-w-4xl">
          <h1 className="heading-display max-w-4xl text-4xl text-charcoal sm:text-6xl">
            {role
              ? `${role} building a strong software foundation.`
              : 'Building a strong software foundation.'}
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-7 text-charcoal/75 sm:text-lg sm:leading-8">
            {introduction ||
              'Profile details will appear here once connected to Supabase.'}
          </p>
        </div>
        <a
          className="mt-10 inline-flex items-center gap-3 rounded-sm text-sm font-medium text-taupe transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3"
          href="#journey"
        >
          <span className="grid size-10 place-items-center rounded-full border border-brown-light/70">
            <ArrowDown aria-hidden="true" size={17} />
          </span>
          My journey so far
        </a>
      </m.div>
    </section>
  )
}
