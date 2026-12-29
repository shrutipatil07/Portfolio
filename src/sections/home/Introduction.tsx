import { ArrowUpRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

type IntroductionProps = {
  name?: string
  imageSrc?: string
}

export function Introduction({ name = 'Your Name', imageSrc }: IntroductionProps) {
  const initial = name.charAt(0).toUpperCase()
  const [showPhoto, setShowPhoto] = useState(Boolean(imageSrc))

  return (
    <section className="pb-16 pt-8 sm:pb-20 sm:pt-12" id="introduction">
      <div className="grid items-center gap-10 lg:grid-cols-[0.72fr_1fr] lg:gap-20">
        <div className="relative mx-auto w-full max-w-sm">
          <div className="aspect-[4/5] overflow-hidden rounded-card border border-brown-light/55 bg-beige p-3 shadow-card">
            {imageSrc && showPhoto ? (
              <img
                alt={`Portrait of ${name}`}
                className="size-full rounded-[0.7rem] object-cover"
                decoding="async"
                onError={() => setShowPhoto(false)}
                src={imageSrc}
              />
            ) : (
              <div className="relative grid size-full place-items-center overflow-hidden rounded-[0.7rem] bg-charcoal">
                <div className="absolute -bottom-12 -right-12 size-48 rounded-full bg-brown/75" />
                <div className="absolute -left-12 -top-12 size-36 rounded-full border border-ivory/20" />
                <span className="relative font-display text-8xl text-ivory">{initial}</span>
                <span className="absolute bottom-5 left-5 text-xs font-medium uppercase tracking-[0.16em] text-ivory/75">
                  Portrait
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <p className="eyebrow mb-4">A little about me</p>
          <h2 className="heading-display max-w-xl text-3xl text-charcoal sm:text-4xl">
            Learning by building practical software.
          </h2>
          <div className="mt-6 max-w-xl space-y-4 text-base leading-7 text-charcoal/75">
            <p>
              I am a Computer Engineering student with a strong interest in software engineering,
              database systems, and web applications.
            </p>
            <p>
              Through academic and independent projects, I am developing practical skills in Java,
              SQL, React, and full-stack application development.
            </p>
          </div>
          <Link
            className="mt-8 inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-brown-dark transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3"
            to="/about"
          >
            More about my approach <ArrowUpRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    </section>
  )
}
