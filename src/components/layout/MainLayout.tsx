import type { ReactNode } from 'react'
import { aboutProfile } from '../../data/profile'
import { Container } from '../common/Container'
import { Footer } from './Footer'
import { Navbar } from './Navbar'

type MainLayoutProps = {
  children: ReactNode
  className?: string
  name?: string
  contained?: boolean
}

export function MainLayout({
  children,
  className = '',
  name = aboutProfile.name,
  contained = true,
}: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-ivory">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Navbar name={name} />
      <main className={`flex-1 focus:outline-none ${className}`.trim()} id="main-content" tabIndex={-1}>
        {contained ? <Container>{children}</Container> : children}
      </main>
      <Footer name={name} />
    </div>
  )
}
