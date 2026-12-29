import type { ReactNode } from 'react'
import { useProfile } from '../../hooks/useProfile'
import type { SocialLink } from '../../types/profile'
import { Container } from '../common/Container'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

type MainLayoutProps = {
  children: ReactNode
  className?: string
  name?: string
  role?: string
  socialLinks?: readonly SocialLink[]
  contained?: boolean
}

export function MainLayout({
  children,
  className = '',
  name,
  role,
  socialLinks,
  contained = true,
}: MainLayoutProps) {
  const { data: profile } = useProfile()
  const resolvedName = name ?? profile?.name ?? 'Portfolio'
  const resolvedRole = role ?? profile?.role
  const resolvedSocialLinks = socialLinks ?? profile?.socialLinks ?? []

  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Navbar name={resolvedName} />
      <main className={`flex-1 focus:outline-none ${className}`.trim()} id="main-content" tabIndex={-1}>
        {contained ? <Container>{children}</Container> : children}
      </main>
      <Footer name={resolvedName} role={resolvedRole} socialLinks={resolvedSocialLinks} />
    </div>
  )
}
