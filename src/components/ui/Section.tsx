import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Container } from '../common/Container'

type SectionProps = {
  children: ReactNode
  muted?: boolean
  contained?: boolean
  className?: string
  containerClassName?: string
} & Omit<ComponentPropsWithoutRef<'section'>, 'children' | 'className'>

export function Section({
  children,
  muted = false,
  contained = true,
  className = '',
  containerClassName = '',
  ...props
}: SectionProps) {
  return (
    <section
      className={`section ${muted ? 'section--muted border-y border-brown-light/35' : ''} ${className}`.trim()}
      {...props}
    >
      {contained ? <Container className={containerClassName}>{children}</Container> : children}
    </section>
  )
}
