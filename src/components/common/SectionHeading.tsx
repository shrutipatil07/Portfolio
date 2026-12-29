import type { ReactNode } from 'react'

type SectionHeadingProps = {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'mx-auto text-center' : ''

  return (
    <header className={`max-w-2xl ${alignment} ${className}`.trim()}>
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h2 className="heading-display text-3xl text-charcoal sm:text-4xl">{title}</h2>
      {description ? (
        <p className="mt-4 text-base leading-7 text-charcoal/70">{description}</p>
      ) : null}
    </header>
  )
}
