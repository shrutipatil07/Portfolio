import { Link } from 'react-router-dom'
import type { SocialLink } from '../../types/profile'
import { Container } from '../common/Container'
import { SocialLinks } from '../common/SocialLinks'

const footerLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Skills', to: '/skills' },
  { label: 'Projects', to: '/projects' },
  { label: 'Education', to: '/education' },
  { label: 'Experience', to: '/experience' },
  { label: 'Resume', to: '/resume' },
  { label: 'Contact', to: '/contact' },
] as const

type FooterProps = {
  name?: string
  role?: string
  socialLinks?: readonly SocialLink[]
}

export function Footer({ name = 'Portfolio', role, socialLinks = [] }: FooterProps) {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-brown-light/45 bg-beige/55">
      <Container className="grid gap-8 py-10 md:grid-cols-[1.2fr_1fr] md:items-end">
        <div>
          <p className="font-display text-xl tracking-[-0.025em] text-charcoal">{name}</p>
          <p className="mt-1.5 max-w-sm text-sm text-taupe">
            {role ? `${role}. Built with quiet intention.` : 'Built with quiet intention.'}
          </p>
          <nav aria-label="Footer navigation" className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
            {footerLinks.map((link) => (
              <Link
                className="rounded-sm text-xs font-medium text-charcoal/70 transition-colors hover:text-brown-dark focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-2"
                key={link.to}
                to={link.to}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-4 md:items-end">
          <SocialLinks links={socialLinks} variant="inline" />
          <p className="text-xs text-taupe">
            © {year} {name}. All rights reserved.
          </p>
        </div>
      </Container>
    </footer>
  )
}
