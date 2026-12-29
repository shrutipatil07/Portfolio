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
  profileImage: string
  resumeUrl: string
  interests: readonly string[]
  developmentJourney: readonly string[]
  objectives: readonly string[]
  socialLinks: readonly SocialLink[]
}
