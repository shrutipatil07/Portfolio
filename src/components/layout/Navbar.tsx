import { Menu, X } from 'lucide-react'
import { AnimatePresence, m } from 'motion/react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { aboutProfile } from '../../data/profile'
import { Button } from '../common/Button'
import { Container } from '../common/Container'

const navigation = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Skills', href: '/skills' },
  { label: 'Projects', href: '/projects' },
  { label: 'Education', href: '/education' },
  { label: 'Experience', href: '/experience' },
  { label: 'Resume', href: '/resume' },
] as const

type NavbarProps = {
  name?: string
}

export function Navbar({ name = aboutProfile.name }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { pathname } = useLocation()
  const initial = name.charAt(0).toUpperCase()

  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  useEffect(() => {
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1024) setIsOpen(false)
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    window.addEventListener('resize', closeOnDesktop)
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      window.removeEventListener('resize', closeOnDesktop)
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [])

  return (
    <header className="sticky top-0 z-50 border-b border-brown-light/45 bg-ivory/92 backdrop-blur-md">
      <Container className="flex h-18 items-center justify-between gap-4">
        <Link
          aria-label={`${name}, home`}
          className="group flex shrink-0 items-center gap-2.5 rounded-button focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3 sm:gap-3"
          to="/"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-charcoal font-display text-lg text-ivory transition-transform duration-200 ease-[var(--ease-gentle)] group-hover:-rotate-6">
            {initial}
          </span>
          <span className="whitespace-nowrap font-display text-base tracking-[-0.025em] text-charcoal sm:text-xl">
            {name}
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-0.5 lg:flex">
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) =>
                `rounded-button px-2.5 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-2 xl:px-3 ${
                  isActive
                    ? 'bg-beige text-charcoal'
                    : 'text-charcoal/70 hover:bg-beige/70 hover:text-charcoal'
                }`
              }
              end={item.href === '/'}
              key={item.href}
              to={item.href}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <Link className="button button-primary hidden !min-h-10 !px-4 lg:inline-flex" to="/contact">
            Contact
          </Link>

          <Button
            aria-controls="mobile-navigation"
            aria-expanded={isOpen}
            aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="!min-h-10 !w-10 !p-0 lg:hidden"
            onClick={() => setIsOpen((open) => !open)}
            variant="secondary"
          >
            {isOpen ? <X aria-hidden="true" size={19} /> : <Menu aria-hidden="true" size={19} />}
          </Button>
        </div>
      </Container>

      <AnimatePresence initial={false}>
        {isOpen ? (
          <m.div
            animate={{ opacity: 1, height: 'auto' }}
            className="overflow-hidden border-t border-brown-light/35 bg-ivory lg:hidden"
            exit={{ opacity: 0, height: 0 }}
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <Container>
              <nav aria-label="Mobile navigation" className="flex flex-col gap-1 py-4">
                {navigation.map((item) => (
                  <NavLink
                    className={({ isActive }) =>
                      `rounded-button px-3.5 py-2.5 text-base font-medium transition-colors focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-2 ${
                        isActive
                          ? 'bg-beige text-charcoal'
                          : 'text-charcoal/75 hover:bg-beige/70 hover:text-charcoal'
                      }`
                    }
                    end={item.href === '/'}
                    key={item.href}
                    onClick={() => setIsOpen(false)}
                    to={item.href}
                  >
                    {item.label}
                  </NavLink>
                ))}
                <Link
                  className="button button-primary mt-3 w-full"
                  onClick={() => setIsOpen(false)}
                  to="/contact"
                >
                  Contact
                </Link>
              </nav>
            </Container>
          </m.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
