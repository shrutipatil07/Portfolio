import { ArrowUpRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

export function ContactCTA() {
  return (
    <section className="pb-16 sm:pb-20" id="contact">
      <div className="relative overflow-hidden rounded-card bg-charcoal px-6 py-12 text-ivory sm:px-10 sm:py-16 lg:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-18 -top-18 size-64 rounded-full border border-ivory/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-30 right-20 size-64 rounded-full bg-brown/25 blur-3xl"
        />
        <div className="relative max-w-2xl">
          <p className="eyebrow text-brown-light">Get in touch</p>
          <h2 className="heading-display mt-4 text-3xl text-ivory sm:text-5xl">
            Let’s make something clear, useful, and lasting.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-ivory/75">
            Whether you have a Software Engineer opportunity, a collaborative project, or a
            promising first idea, I would be glad to hear about it.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              className="button bg-ivory text-charcoal hover:-translate-y-0.5 hover:bg-beige hover:text-charcoal"
              to="/contact"
            >
              <Mail aria-hidden="true" size={17} /> Get in touch
            </Link>
            <Link
              className="button border border-ivory/40 bg-transparent text-ivory hover:-translate-y-0.5 hover:border-ivory/75 hover:bg-ivory/10 hover:text-ivory"
              to="/resume"
            >
              View résumé <ArrowUpRight aria-hidden="true" size={17} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
