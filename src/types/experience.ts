export type Experience = {
  organization: string
  position: string
  duration: string
  summary: string
  responsibilities: readonly string[]
  achievements: readonly string[]
  certifications?: readonly {
    title: string
    url: string
  }[]
}
