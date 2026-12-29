import type { ReactNode } from 'react'

type BadgeProps = {
  children: ReactNode
  variant?: 'default' | 'muted' | 'subtle'
  className?: string
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'border-brown-light/60 bg-ivory text-charcoal/80',
  muted: 'border-brown-light/55 bg-beige/55 text-charcoal/75',
  subtle: 'border-brown-light/65 bg-beige/50 text-charcoal/80',
}

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3.5 py-1.5 text-xs font-medium leading-none ${variantClasses[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  )
}
