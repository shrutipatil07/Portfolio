import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react'

type CardProps<T extends ElementType = 'div'> = {
  as?: T
  children: ReactNode
  interactive?: boolean
  className?: string
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'children' | 'className'>

export function Card<T extends ElementType = 'div'>({
  as,
  children,
  interactive = false,
  className = '',
  ...props
}: CardProps<T>) {
  const Component = as ?? 'div'

  return (
    <Component
      className={`card ${interactive ? 'card-interactive' : ''} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  )
}
