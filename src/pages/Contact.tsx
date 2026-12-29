import { Mail } from 'lucide-react'
import { Container } from '../components/common/Container'
import { SocialLinks } from '../components/common/SocialLinks'
import { MainLayout } from '../components/layout/MainLayout'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useProfile } from '../hooks/useProfile'
import { ContactForm } from '../sections/contact/ContactForm'

export function Contact() {
  const { data: profile } = useProfile()
  useDocumentTitle('Contact', profile?.name)

  return (
    <MainLayout
      contained={false}
      name={profile?.name}
      role={profile?.role}
      socialLinks={profile?.socialLinks}
    >
      <Container>
        <section className="pb-14 pt-14 sm:pb-20 sm:pt-20 lg:pt-24">
          <p className="eyebrow mb-5">Contact</p>
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <h1 className="heading-display max-w-3xl text-4xl text-charcoal sm:text-6xl">
              Have a good idea? <span className="text-brown-dark">Let’s talk about it.</span>
            </h1>
            <p className="max-w-md text-base leading-7 text-charcoal/70 lg:justify-self-end">
              I am always interested in thoughtful projects, collaborative teams, and conversations
              that begin with curiosity.
            </p>
          </div>
        </section>

        <section className="grid gap-10 border-t border-brown-light/45 pb-[var(--spacing-section)] pt-10 sm:pt-14 lg:grid-cols-[0.78fr_1.22fr] lg:gap-16">
          <aside>
            <p className="eyebrow mb-4">Elsewhere</p>
            <h2 className="heading-display text-3xl text-charcoal">Connect through my work.</h2>
            {profile?.email ? (
              <a
                className="mt-5 inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-brown-dark transition-colors hover:text-charcoal focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-2"
                href={`mailto:${profile.email}`}
              >
                <Mail aria-hidden="true" size={16} />
                {profile.email}
              </a>
            ) : (
              <p className="mt-5 text-sm leading-6 text-taupe">
                Send a message using the form or connect via the public profile links below.
              </p>
            )}
            <SocialLinks className="mt-6" links={profile?.socialLinks} />
          </aside>

          <div>
            <p className="eyebrow mb-4">Send a note</p>
            <ContactForm />
          </div>
        </section>
      </Container>
    </MainLayout>
  )
}
