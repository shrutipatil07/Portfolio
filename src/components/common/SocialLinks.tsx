import { ArrowUpRight, BriefcaseBusiness, Code2, Mail } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { SocialLink } from '../../types/profile'

const platformIcons: Record<SocialLink['platform'], LucideIcon> = {
  github: Code2,
  linkedin: BriefcaseBusiness,
  mail: Mail,
}

type SocialLinksProps = {
  links?: readonly SocialLink[]
  className?: string
  variant?: 'button' | 'inline'
}

export function SocialLinks({ links = [], className = '', variant = 'button' }: SocialLinksProps) {
  if (!links.length) return null

  return (
    <div
      className={`flex flex-wrap ${variant === 'button' ? 'gap-2.5' : 'gap-x-5 gap-y-3'} ${className}`.trim()}
    >
      {links.map(({ label, href, platform }) => {
        const Icon = platformIcons[platform]
        const isExternal = href.startsWith('http')

        if (variant === 'inline') {
          return (
            <a
              className="group inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-charcoal/75 transition-colors hover:text-brown-dark focus-visible:outline-3 focus-visible:outline-brown/55 focus-visible:outline-offset-3"
              href={href}
              key={label}
              rel={isExternal ? 'noopener noreferrer' : undefined}
              target={isExternal ? '_blank' : undefined}
            >
              <Icon aria-hidden="true" size={15} strokeWidth={1.7} />
              {label}
              {isExternal ? (
                <ArrowUpRight
                  aria-hidden="true"
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  size={13}
                />
              ) : null}
            </a>
          )
        }

        return (
          <a
            className="button button-secondary !min-h-10 !px-3.5"
            href={href}
            key={label}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            target={isExternal ? '_blank' : undefined}
          >
            <Icon aria-hidden="true" size={16} />
            {label}
            {isExternal ? <ArrowUpRight aria-hidden="true" className="text-taupe" size={14} /> : null}
          </a>
        )
      })}
    </div>
  )
}
