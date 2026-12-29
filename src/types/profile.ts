export type SocialLink = {
  label: string
  href: string
  platform: 'github' | 'linkedin' | 'mail'
  placeholder?: boolean
}

export type Profile = {
  name: string
  role: string
  introduction: string
  story: string
  profileImage: string | null
  email?: string | null
  resumeUrl: string | null
  interests: readonly string[]
  developmentJourney: readonly string[]
  objectives: readonly string[]
  socialLinks: readonly SocialLink[]
}
