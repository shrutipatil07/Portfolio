export type Project = {
  id: string
  title: string
  category: string
  description: string
  image: string
  imageAlt: string
  technologies: readonly string[]
  githubUrl: string
  liveUrl?: string
  featured?: boolean
}
